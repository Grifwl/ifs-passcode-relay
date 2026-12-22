# ifs-passcode-relay

Telegram bot that lets attendees of an *Ingress First Saturday* (IFS) event
collaboratively assemble a redeemable in-game passcode in real time, by
reporting the character they found at each position of a portal-derived
passcode.

This file documents project-specific architecture and conventions for
whoever (human or Claude) works on this codebase. Global conventions
(commit style, docstrings, Git Flow, etc.) live in the user's global
`CLAUDE.md` and always apply on top of what's written here.

## Terminology

Three unrelated things in this project can get called "a code" in casual
speech, and mixing them up is an easy, recurring mistake — this file, the
codebase, and any conversation about the project must keep them distinct:

- **passcode** — the redeemable in-game string assembled position by
  position from what agents report (see "Passcode pattern" below). This
  is what `/verify` matches against, what `/status` renders, and
  what the final message contains. Always call this the **passcode** —
  untranslated, in every language except Basque, which uses "pasakode"
  (see Internationalization) — never
  "the code" / "el codi" / "el código" / "le code".
- **join code** — `events.code`, the short, random string (e.g.
  `7KPQ2M`) an event is created with, used only with `/join <code>`,
  `/sharetext [code]`, and shown back by `/current`/`/events`; it
  identifies *which event*, not anything about the passcode inside it.
  This is the one thing that's actually called "code" (`codi`/`código`)
  in bot text, and only this.
- **language code** — the two-letter argument to `/language <code>`
  (`en`/`ca`/`es`/`fr`/`gl`/`eu`/`pt`/`it`/`de`), unrelated to either of
  the above.

If a conversation about this project — including with the human
maintainer — uses "code"/"codi" ambiguously or where "passcode" is
meant, resolve it from context and use the correct term going forward
(usually **passcode**) rather than carrying the ambiguity into code,
docs, or bot text.

## Domain context

Ingress First Saturday is a recurring in-person Ingress event. During it,
players are shown images of a set of portals; visiting each one in the
field and inspecting its media yields one character. Concatenating the
characters in the right order produces a passcode redeemable in the game
store for an IFS item pack.

Several IFS events can be running at the same time (different cities,
different dates), each with its own passcode. A Telegram user (an
"agent") can be actively contributing to at most one event at a time.

## Platform

- **Runtime**: Cloudflare Workers. No long-running process — Telegram
  delivers updates via **webhook**, not polling.
- **Bot framework**: [grammY](https://grammy.dev), using its Cloudflare
  Workers adapter (`webhookCallback(bot, "cloudflare-mod")`).
- **HTTP routing**: [Hono](https://hono.dev). `POST /telegram/webhook` is
  the bot; `GET /` serves the public landing page (`src/landing.ts`),
  language-negotiated from the `Accept-Language` header via the same
  `resolveLanguage()` used for Telegram users — except a `?lang=<code>`
  query param, when present and one of the supported codes, always wins
  over that header instead. This is what lets the landing page's footer
  render every language's name as a `?lang=` link (skipping the one
  currently displayed, the same convention the bot's own language-switch
  keyboard follows — see Internationalization): a visitor whose browser
  only reports a generic Accept-Language can still reach their real
  language in one click, with no JavaScript involved. `GET /favicon.ico`
  redirects to `/logo.png`.
- **Static assets**: `public/` (currently just `logo.png`, used as the
  landing page's header image and favicon) is served directly by
  Cloudflare via `wrangler.toml`'s `[assets]` block — any request whose
  path matches a file there never reaches the Worker's `fetch` handler
  at all, so routes like `/` stay fully dynamic.
- **Database**: Cloudflare D1 (managed SQLite), accessed through the `DB`
  binding declared in `wrangler.toml`. All state lives in D1 — a Worker
  invocation must not rely on in-memory state surviving between requests.
- **Domain**: `ifspasscoderelay.grifwl.blue`, mapped to the Worker as a
  Custom Domain declared directly in `wrangler.toml`'s `routes`
  (`custom_domain = true`). Since the `grifwl.blue` zone is on the same
  Cloudflare account used to deploy, `wrangler deploy` provisions the
  DNS record and certificate on its own — no dashboard step needed.
- **Command list**: registered from application code via the Bot API's
  `setMyCommands` (grammY exposes this as `bot.api.setMyCommands(...)`),
  not through BotFather's `/setcommands` — call it once on startup/deploy
  so it can never drift from what the handlers actually implement.
- **Secrets**: `BOT_TOKEN` is set with `wrangler secret put BOT_TOKEN` in
  production; for local development it goes in `.dev.vars` (gitignored).
- **Webhook verification**: `setWebhook` is called with a random
  `secret_token`, also stored as the `TELEGRAM_WEBHOOK_SECRET` secret.
  Telegram echoes it back on every update as the
  `X-Telegram-Bot-Api-Secret-Token` header; the webhook handler must
  reject any request where it doesn't match before doing anything else,
  since the endpoint is otherwise a public, unauthenticated URL. See
  `README.md`'s setup guide for the exact commands.

## Passcode pattern

A passcode is not an arbitrary string of characters — it follows a
**pattern** made of typed slots:

- `X` — one letter (`A`-`Z`).
- `9` — one digit (`0`-`9`).
- `*` — one whole word, drawn from a growing vocabulary of known words
  (see below). Unlike `X`/`9`, a word slot's value is multiple
  characters, but it still occupies exactly **one position/slot** in the
  numbering used everywhere else in the bot (submissions, `/resolve`,
  etc.).

The default pattern is `XXX99*999XX`, which expands to 11 slots:

```
slot:   1  2  3  4  5  6       7  8  9  10 11
type:   X  X  X  9  9  *       9  9  9  X  X
```

Slot 6 is the whole word; slot 7 is the first digit *after* the word, not
the 7th character of the string. This slot-based numbering (not raw
character index) is what participants use when they report a value.

An event's creator can override the pattern at creation time
(`/newevent <name> | <pattern>`); it must be a non-empty string made only
of `X`, `9` and `*`. Validation of a *submitted value*'s type against its
slot is a soft check, not a hard block — see "Confirmation on conflicting
or pattern-breaking input" below, since the pattern itself might have
been configured wrong and the bot should not make it impossible to
recover from that.

### Known words

Word-slot values are matched case-insensitively against a global,
cross-event `known_words` table that starts empty and grows organically:
the first time a word is reported it is stored (uppercased) and reused
as a suggestion from then on; there is no closed vocabulary to maintain
by hand, though a seed list can be bulk-imported via a migration if one
is ever supplied.

## Data model (D1)

- **`users`** — one row per Telegram user who has ever interacted with the
  bot, independent of event membership.
  `user_id` (PK, Telegram id), `language`
  (`en`|`ca`|`es`|`fr`|`gl`|`eu`|`pt`|`it`|`de`),
  `created_at`.
- **`events`** — an IFS event.
  `id` (PK), `code` (unique short join code, e.g. `7KPQ2M`), `name`,
  `pattern` (e.g. `XXX99*999XX`, see above), `status`
  (`active`|`closed`), `closed_reason` (`completed`|`abandoned`|`NULL`
  — null while active; see "Succession on leaving an event" for the
  `abandoned` case, which — unlike `completed` — is not final: see
  "Reviving an abandoned event"), `admin_user_id` (user id of the event's current
  administrator — set at creation time, but transferable, see
  Administrator succession), `created_at`. Only `code`
  is unique — `name` is not, so running `/newevent` twice with the exact
  same name is expected to succeed and simply produces two independent
  events with two different join codes, not a conflict. Since the name
  is the only thing participants see when deciding which code to join,
  it should be specific enough to tell same-named IFS events apart —
  e.g. include the event's year and month, as in `Barcelona 2026-08`
  rather than a bare `Barcelona` that collides with every other
  Barcelona IFS ever run.
- **`participants`** — an agent currently attending exactly one event.
  Row is deleted on `/leave`, on `/kick`, or replaced when the agent joins
  a different event.
  `user_id` (PK), `event_id`, `chat_id`, `status_message_id` (id of the
  live-updating status message edited on every passcode change),
  `joined_at`, `last_active_at` (touched on every update from this
  user, of any kind — see "Claiming with `/claim`").
- **`participant_history`** — append-only trail of every membership
  `participants` has ever held, archived the moment a row is about to
  be deleted (`/leave`, `/kick`) or overwritten (a `/join`/`/newevent`
  switch to a different event) — see `db/participants.ts`'s
  `removeParticipant` and `joinEvent`. This is what lets `/events` (see
  below) answer "what have I been part of", something `participants`
  alone can't, since it only ever holds *current* membership.
  `id` (PK), `event_id`, `user_id`, `joined_at` (copied from the
  archived row), `left_at`.
- **`passcode_reports`** — log of every accepted submission (including
  deliberate duplicates from two different agents disagreeing, created
  via the confirmation prompt below), append-only with exactly one
  exception: a user's own prior row at a position is deleted when they
  later correct that same position (see "Self-correction vs.
  disagreeing with someone else"). This is the source of truth;
  everything else is derived from it.
  `id` (PK), `event_id`, `position` (slot index), `value`, `user_id`,
  `display_name_snapshot`, `created_at`.
- **`passcode_candidates`** — a **SQL view**, not a stored table: distinct
  values reported for a position, aggregated live from
  `passcode_reports`, **excluding** reports from users currently flagged
  `troll` for that event (see Trust below). Computed on every read rather
  than maintained incrementally on write, since report volumes are small
  enough that this can't meaningfully cost anything, and it removes an
  entire class of bugs where a maintained aggregate silently drifts from
  its source of truth.
  Columns: `event_id`, `position`, `value`, `supporter_count` (distinct
  non-troll users who reported it), `trusted_count` (of those, how many
  are flagged `trusted` for the event), `last_reported_at`.
- **`passcode_resolutions`** — the canonical value for a position, set
  explicitly by the event's administrator once they're confident which
  candidate is correct. While a position has no resolution, all of its
  candidates are considered live and feed into the variant listing
  described below.
  `event_id`, `position`, `value`, `resolved_by`, `resolved_at`. Primary
  key: `(event_id, position)`.
- **`event_trust`** — per-event trust flag on a participant, set by the
  event's administrator (see Trust below).
  `event_id`, `user_id`, `status` (`trusted`|`troll`), `set_by`,
  `set_at`. Primary key: `(event_id, user_id)`. Not cleared by `/kick` —
  kicking stops future submissions, trust status independently controls
  whether past/future reports count in `passcode_candidates`.
- **`known_words`** — global vocabulary for `*` slots, shared across all
  events.
  `word` (PK, uppercased), `first_used_in_event_id`, `first_used_at`,
  `use_count`.
- **`admin_claims`** — at most one open `/claim` negotiation per event
  (see "Claiming with `/claim`").
  `event_id` (PK), `initiated_at`, `notify_chat_id`, `notify_message_id`
  (where the administrator's Accept/Keep message was sent, so it can be
  edited once the negotiation resolves).
- **`admin_claim_candidates`** — every participant who has run
  `/claim` during the currently open negotiation for an event.
  `event_id`, `user_id`, `claimed_at`. Primary key: `(event_id,
  user_id)`.
- **`pending_newevents`** — at most one not-yet-created event per user,
  waiting on their answer to `/newevent`'s leave-confirmation (see
  "Succession on leaving an event"). Holds what a confirm button's
  `callback_data` can't: an arbitrary event name doesn't reliably fit
  Telegram's 64-byte limit, so the name/pattern are looked up from here
  by the tapping user's own id instead of being encoded in the button.
  `user_id` (PK), `name`, `pattern`, `created_at`. A repeat `/newevent`
  before confirming just overwrites it; confirming or cancelling
  deletes it.

- **`deleted_users`** — who deleted their data in the last 24 hours (see
  "Personal data"). `user_id` (PK), `blocked_until` (Unix seconds).
- **`daily_usage`** — D1 rows read and written by the bot per UTC day
  (see "Database usage").
  `day` (PK, `YYYY-MM-DD`), `rows_read`, `rows_written`, `alerted`.

### Database usage

D1's free plan allows 5 million rows read and 100,000 written per UTC
day, shared by every event in the world. Past that, every query fails
until 00:00 UTC, so an event in progress would simply stop.

- **Never read event state inside a loop over participants.** The
  passcode is the same for everyone: `broadcastPasscodeUpdate` loads it
  once and renders it once per language. `test/bot/database.test.ts`
  guards this.
- `trackUsage` (`src/services/usage.ts`) wraps `env.DB` for the webhook
  and `/admin` routes, counts the rows each request uses and adds them
  to `daily_usage`. A new route that uses the database needs it too.
- The first time in a day that either total reaches 50% of its limit, the
  chat in the optional `OPERATOR_CHAT_ID` secret gets a message, in time
  to upgrade the Cloudflare plan.
- An error while handling an update is answered with
  `common.genericError` (see `bot.ts`), so a report that couldn't be
  saved never goes unnoticed.

### CPU time

The Workers free plan allows 10 ms of CPU per request. Going over it now
and then is tolerated; doing it consistently gets requests terminated.
Most of what an update uses goes into making requests to D1 and Telegram,
not into the bot's own logic.

- Every request to D1 costs CPU, also when several run in parallel.
  `createBot` wraps the database with `batchingDatabase`
  (`db/batching.ts`), which sends statements started at the same time as
  one request. So start independent queries together with `Promise.all`
  instead of awaiting them one by one.
- Statements that must succeed or fail together use an explicit
  `db.batch`, as `replaceReport` does.
- `test/bot/database.test.ts` limits the requests a report may make.
- `npx wrangler tail ifs-passcode-relay --format json` shows the real
  `cpuTime` of each request. Local figures only serve for comparisons.

## Portal photos

IFS organizers publish one large image (the **sheet**) with a numbered
photo of each portal. The event's administrator sends it to the bot, as a
photo or an image file, and the bot cuts it into one photo per position.
Only the organizers have the original; anyone else forwards the message
from the event's Telegram group, so an image already compressed by
Telegram, possibly with a caption, is the usual case.

- **Finding the photos** (`domain/photoDetection.ts`): the page is white
  and the photos sit in a grid, so no AI is involved. Touching non-white
  pixels are grouped, groups too small to be a photo (the labels) are
  dropped, pieces of a photo split by a white band are joined, and the
  rest are aligned by row and column. Reading order is position order.
- **Free-plan limits**: a request has 10 ms of CPU, far too little to
  decode the sheet. Cloudflare Images (`IMAGES` binding) scales it down
  to a 240-pixel PNG, which the Worker decodes and searches, and then cuts
  the original (`services/photoSheet.ts`). Each sheet uses one
  transformation per photo plus one, or plus two if it is over 500 KB, out
  of 5,000 free ones a month: those are compressed first, because the
  whole sheet is sent again for every photo and that is what costs the
  most CPU. Since the bot is public, uploads are limited per event and per
  user (`domain/photos.ts`).
- **Nothing is shared before the administrator confirms** the photos they
  are shown. If the count doesn't match the pattern, or the image can't be
  processed, they are offered to share it whole. A later upload replaces
  an earlier one.
- **Storage**: `photo_uploads` (one row per sheet, with its `status`:
  `pending`, `cut`, `whole` or `discarded`) and `portal_photos` (one
  Telegram `file_id` per position). The images themselves stay on
  Telegram. A `file_id` only works for the bot that received it.
- **Who gets what**: on confirming, everyone gets the first photo they
  haven't reported; so does anyone joining later. They don't get all of
  them, since the event's own channel already has the sheet. After a
  *first* report at a position (never a correction, repetition or
  removal), its author gets the photo of the next position they haven't
  reported, wrapping around to earlier ones at the end
  (`nextPhotoPosition`). Reporting 3 and then 2 sends photo 4.
- Sending the next photo must never make the report itself look failed:
  `sendNextPhoto` logs its errors and carries on.

## Conflict handling

Submissions are **never overwritten**: if two agents report different
values for the same position, both are kept as candidates. The passcode
is therefore not always a single string — it is the cross product of the
candidate sets of every unresolved position (resolved positions
contribute exactly one fixed value).

The event's administrator resolves a disagreement with `/resolve <position>
<value>` (or `/resolve <position> @user`, using the value that
participant reported), which fixes that position's value and removes it
from the combinatorial expansion; `/unresolve <position>` reopens it.
This command doubles as the position-locking moderation tool — there is
no separate "lock" command, since resolving *is* locking.

Calling `/resolve <position>` with no value or `@user` instead lists
that position's current candidates (from `passcode_candidates`) with
each one's supporter count, ordered most- to least-supported, and
attaches one inline button per candidate in that same order so the
administrator can resolve with a tap instead of retyping the value. If the
position has no candidates yet, the bot says so and shows no buttons.
Alongside the total supporter count, a candidate whose supporters
include at least one participant flagged `trusted` for the event also
shows how many of them are trusted (e.g. `5 (2)` for 5 total
supporters, 2 of them trusted) — both in the listing text and on the
button label — so the administrator can weigh a value backed by trusted
agents over an equally-supported one that isn't, without having to
cross-reference `/trust` status by hand. This is `/trust`'s only
functional effect on `/resolve` beyond the `@user` convenience already
described above; it never causes automatic resolution.
Since `passcode_candidates` doesn't take resolution status into
account, this also works on an already-resolved position, letting the
administrator switch it to a different reported value without an
`/unresolve` round-trip first. The button's `callback_data` carries the
event id, position and value directly (`resolve:<eventId>:<position>:
<value>`, mirroring `/submit`'s confirmation buttons) and re-checks
that the tapper is still the event's administrator before acting, since the
button persists in the chat after being sent.

Calling `/resolve` with **no arguments at all** starts a walkthrough of
every position genuinely in disagreement — unresolved *and* with more
than one live candidate, not merely unfilled (see
`domain/passcode.ts`'s `getConflictingPositions`). It sends the same
candidate-listing message as `/resolve <position>` for the first such
position (lowest position number first), but with its buttons tagged
`resolveall:<eventId>:<position>:<value>` instead of `resolve:...`.
Resolving via one of those buttons immediately sends the next
position still in disagreement the same way, and so on, until none are
left, at which point the bot says so instead of sending another
candidate listing. There is no stored "which position are we up to"
state for this — each step recomputes the current conflict list from
D1 from scratch, so it stays correct even if new reports arrive
mid-walkthrough (a position resolved this way, or newly reported into
by someone else, simply won't reappear in the next recomputation). If
there is nothing in disagreement when `/resolve` is run bare, it says
so immediately instead of listing anything.

That "nothing in disagreement" message never offers a shortcut to
close the event, even when every position also happens to be resolved
or narrowed down to exactly one live candidate. Full consensus among
reporters is not proof the passcode is actually correct — everyone
could still be systematically wrong about the same position (e.g.
misreading a portal's glyph the same way) — so it is deliberately not
sufficient grounds to close. The message instead points the
administrator at `/verify`: only a passcode the game itself has
confirmed at the redeem screen can close the event (see "Confirming a
store-validated passcode with `/verify`" below, which is why that
command is no longer just a convenience for brute-forcing multiple
candidates but the sole path to completing an event).

Because the number of unresolved positions with more than one candidate
must be kept from exploding combinatorially in the rendered message,
implementation must cap the number of rendered variants (suggested cap:
16); beyond the cap, render a summary instead (event progress + which
positions are still in conflict) and prompt the administrator to `/resolve`
some of them, rather than printing an unreadable wall of codes.

### Rendering combinations

Every distinct full-passcode combination (one value per slot, taken from
each position's candidates) is rendered in its own Telegram monospace
code block, so it can be tap-to-copied on mobile directly into the
in-game redeem screen — "fixed-size block" here means a consistent
monospaced format, not that every combination is padded to equal
character width (word slots vary in length). Each block is annotated
with the number of distinct supporters behind it; for the least-supported
combinations, the supporters' display names are also shown, so the
event's administrator can spot a likely troll or a known-reliable agent and
act on it (see Trust below). Example shape:

```
ABC12GLYPH345XY
```
👥 5

```
ABC12GLIPH345XY
```
👥 1 — @suspicious_agent ⚠️

### Confirming a store-validated passcode with `/verify`

`/verify <passcode>` (administrator-only) is the **only** way to complete
and close an event — there is no separate `/closeevent` command. Even
when every position has a single, unanimous candidate (or has all been
individually `/resolve`d), that reflects agreement among reporters, not
confirmation that the passcode actually works: reporters can be
unanimous and still wrong. Requiring `/verify` forces the administrator
to have actually copied a candidate passcode, pasted it into the game's
redeem screen, and had the game confirm it, before the event can be
declared done. When there are few enough conflicting positions that
brute-forcing the redeem screen with a handful of the rendered
combinations above is practical, this is also a convenient way to
settle every remaining disagreement in one shot instead of resolving
each conflicting position by hand — but that convenience is secondary
to it being mandatory.

Because that passcode can only ever have been copied from one of the
combinations implied by the event's current reports, matching it
against every such combination (the same cross product `/status` and
this section's rendering already compute, just without capping to 16 or
sorting by supporter count — see `domain/passcode.ts`'s `matchPasscode`)
identifies, for every position at once, which reported value was the
right one, including positions with more than one live candidate that a
supporter-count ranking alone couldn't settle. This also means `/verify`
never needs to work out a word slot's variable-length span by manually
slicing the string: whichever candidate values line up to reproduce the
pasted passcode character-for-character *are* the boundaries, implicitly.

A successful match resolves every position to the value implied by that
combination (even ones that weren't in dispute — harmless, since it's
the same value they already had) and immediately closes the event,
since a store-confirmed passcode leaves nothing further for the
administrator to decide.

Two things can keep `/verify` from settling anything, both reported to
the administrator instead of guessing:

- **No combination matches.** In ordinary use this shouldn't happen —
  the passcode was copied verbatim from an already-rendered combination —
  but state can shift between testing the passcode in-game and running
  `/verify`: a report might get self-corrected, another position might
  get `/resolve`d to a different value in the meantime, or the passcode
  was simply mistyped or missing a candidate that was never reported at
  all. `/verify` reports this rather than resolving nothing silently.
- **More than one combination matches.** Structurally impossible for a
  pattern with a single word slot (`*`), since every `X`/`9` slot is
  exactly one character and the word slot's span is then fully
  determined by the total passcode length — no candidate matching is even
  needed to disambiguate. It only becomes possible with a pattern
  configured with **two or more** word slots, where two different
  candidate splits can concatenate into an identical string (e.g. `"AB"
  + "CD"` and `"A" + "BCD"` both read `"ABCD"`). A safety net for an
  exotic pattern, not the expected path.

As with `buildCombinations`, the raw cross product is capped by the
same `SAFETY_LIMIT` before being enumerated at all; if there are too
many open possibilities to check against, `/verify` asks the
administrator to `/resolve` some positions manually first, same as
`/status`'s own cap-16 message does for rendering.

### Self-correction vs. disagreeing with someone else

Before anything else, a submission is checked against **that same
user's own** most recent report at that position, if any:

- If it's identical, it's a no-op (nothing written, a short
  acknowledgement is enough).
- If it **differs**, this is treated as the agent fixing their own
  mistake, not a new disagreement: no confirmation is needed for this
  reason, their previous report(s) at that position are **deleted**, and
  the new value is inserted in their place. `passcode_reports` is
  therefore append-only with exactly one exception — a user's own prior
  row at a position is removed when they later correct that same
  position.
  If their old value was the only thing keeping that position in
  disagreement (e.g. they were the sole supporter of a minority
  candidate), the disagreement disappears immediately as a side effect —
  the event's administrator does **not** need to `/resolve` it.
  The acknowledgement for a self-correction names **both** the new value
  and the one it replaced, so an agent who corrects the wrong position by
  mistake can immediately undo it by resubmitting the previous value
  shown back to them, without having to remember it themselves.

Only once this self-correction case doesn't apply (i.e. the user has no
prior report at that position, or is resubmitting the same value someone
*else* already reported) do the confirmation rules below kick in.

### Removing your own report

Sending just a position with **no value** — either the bare
`<position>` shorthand or `/submit <position>` with nothing after it —
removes the caller's own most recent report at that position, if one
exists, instead of recording anything. This covers two situations a
plain resubmission can't: reporting to the wrong position by mistake
(the fix above already lets you overwrite a position you *did* mean to
report to, but not un-report one you didn't), and simply not knowing a
position's value yet and wanting it to stop showing your guess as a
candidate.

The removal is unconditional — no Sí/No confirmation, unlike the
conflict/type-mismatch cases above — since it only ever touches the
caller's own report. The acknowledgement names the value that was
removed, the same way a self-correction's acknowledgement names the
value it replaced, so removing the wrong position by mistake is itself
undoable by resubmitting that value. If the caller has no report at that
position, the bot says so instead. Removing a report from an already
**resolved** position doesn't touch the resolution — resolutions and
reports are independent, so the position stays resolved to whatever
`/resolve` last set, and other participants' own reports there, if any,
are unaffected.

### Confirmation on conflicting or pattern-breaking input

A submission triggers a Sí/No inline-keyboard confirmation (via callback
query, not a stored "pending" row — the event id, position and value fit
directly in the button's `callback_data`) whenever either is true:

- **The position already has a different value reported by someone
  else.** Confirming adds the new value as an additional candidate — it
  does **not** replace the other person's, since resolving a genuine
  disagreement between two different agents is the event's administrator's
  call via `/resolve`, not something either agent can override unilaterally
  the way a self-correction can.
- **The value's shape doesn't match its slot's expected type** (a digit
  where the pattern expects a letter, or vice versa). This is a soft
  check only: confirming still accepts the value as-is, in case the
  pattern itself is the thing that's wrong, not the report. This check
  applies regardless of whether the submission is a self-correction.

Declining (No) discards the submission entirely — nothing is written to
`passcode_reports`. Both conditions can apply to the same submission at
once; the confirmation message names whichever apply.

## Trust & moderation

The event's administrator can mark a participant's trust status with
`/trust <user>` (trusted), `/troll <user>` (discard their contributions)
or `/untrust <user>` (back to neutral/default), writing `event_trust`.

- **`troll`** excludes that user's reports from `passcode_candidates` and
  variant generation immediately, since the view reads `event_trust` live
  on every query (and restores them just as immediately on `/untrust`).
  This is a pure exclusion,
  not a negative assertion: a troll's report is just left out of
  consideration, it does **not** mark the value they reported as wrong,
  since a troll can still happen to report a correct value by chance. A
  troll keeps their `participants` row (they are not implicitly kicked,
  see below) and can still technically send reports, but from the
  moment they're flagged: they stop being included in the live
  status-message broadcast (their own message is simply left un-edited
  from then on) and they are skipped when `/verify` closes the event and
  pushes the final passcode to everyone — a troll gets neither further live updates nor
  the final result. `/untrust` reverses all of this (candidates,
  broadcasts) going forward, and additionally refreshes that
  participant's status message once, immediately, to the passcode's
  current state — catching them up on everything they missed while
  flagged, in a single edit rather than by replaying each update they
  were skipped.
  This status is scoped to a single `(event_id, user_id)` pair in
  `event_trust` — it never carries over to another event, past or
  future; the same agent starts neutral every time they join a
  different event, even one administered by the same person, with one
  exception: whoever creates an event is automatically marked `trusted`
  for it, as its first administrator, by `/newevent` itself (see
  Internationalization's "Event creation is special").
- **`trusted`** does **not** bulk-accept anything and must not trigger
  any automatic resolution. It is purely an advisory signal (surfaced in
  the candidate listing, see Rendering combinations, and in `/resolve`'s
  candidate listing, see Conflict handling) that this participant has
  generally been reliable — the administrator still evaluates and resolves
  position by position, since the same trusted agent can be right about
  one position and wrong about another. Its functional effects are: (1)
  `/resolve <position> @user` lets the administrator point at a specific
  report instead of retyping its value, equally usable for any
  participant, trusted or not; and (2) `/resolve`'s candidate listing
  additionally breaks down each candidate's supporter count by how many
  of them are trusted, letting the administrator weigh trusted backing when
  two candidates are otherwise equally supported.

Trust status and event membership remain separate concerns: marking
someone `troll` silences broadcasts to them and discounts their reports,
but leaves their `participants` row in place, so they still occupy their
one-event-at-a-time slot until they `/leave` or the administrator explicitly
`/kick`s them. `/kick <user>` is the only thing that actually removes
someone from `participants` (freeing their slot and blocking further
submissions, since submitting requires being a current participant) — an
administrator who wants a troll gone entirely, not just silenced, calls both
commands.

## Administrator succession

An event has exactly one administrator at a time (`events.admin_user_id`,
set to whoever ran `/newevent` at creation time), and only that person
can run any of the administrator-only commands above, plus `/resolve`,
`/unresolve` and `/verify`. `/promote <user>` transfers this role
outright: the target must already be a participant of the same event,
becomes the new `admin_user_id`, and is marked `trusted` for the event
the same way `/newevent` marks its own first administrator (see Trust &
moderation) — the same reasoning applies, since whoever the previous
administrator hands the role to is, by that act, someone they trust
enough to run the event. The previous administrator's own trust flag is
left untouched either way, and they remain a participant like anyone
else; nothing about `/promote` requires them to also `/leave`. There is
no confirmation prompt, unlike `/submit`'s Sí/No flow — the action is
reversible in practice, since the new administrator can simply
`/promote` the role back. Both the old and new administrator are
notified: the caller gets a direct reply, and the newly promoted user
gets a separate message naming the event, sent to their own chat, in
their own language.

This is the first of three tools for keeping an event recoverable even
if its administrator becomes unavailable: `/promote` lets an
administrator hand off deliberately before stepping away, "Succession
on leaving an event" below covers them leaving without having promoted
anyone, and `/claim` below covers them doing neither — just going
quiet. `/promote` also resets the new administrator's own inactivity
clock (`participants.last_active_at`, see `/claim`), the same as the
other two transfer paths, so a fresh handover always starts with a
clean clock.

### Succession on leaving an event

An agent stops being a participant of their current event not just via
an explicit `/leave`, but also implicitly whenever they join a
*different* one — `/newevent` auto-joins its creator to the event it
just made, and accepting a `/join` switch-confirmation moves the caller
away from whatever event they were in (see Domain context — an agent
contributes to at most one event at a time). If the departing agent was that event's
administrator, **all three of these paths trigger the exact same
succession described below** — not just `/leave` — since silently
letting an administrator wander off to another event would leave the
old one "orphaned": still `active`, with `admin_user_id` pointing at
someone no longer participating in it, and nobody able to run any
administrator command on it (every such command resolves "the event"
from the caller's *own current* `participants` row, not from a search
over everything they administer).

Whether the departure needs confirming first depends on the current
event's own state, not on whether the departing agent administers it:

- **`/leave`** never blocks or asks for confirmation — running it *is*
  the confirmation; the succession below runs as a side effect before
  the caller's `participants` row is deleted.
- **`/newevent`** asks first, but only if the caller currently belongs
  to a still-**active** (unresolved) event — regardless of whether
  they administer it or not: leaving any unresolved event behind
  deserves a heads-up, not just an administrator's own. Declining
  aborts the whole creation — no event is created at all, not even
  under the caller. Accepting creates it and *then* runs succession on
  the event left behind (a no-op if the caller wasn't its
  administrator). If the caller has no current event, or theirs is
  already closed (`completed` or `abandoned`), there's nothing
  meaningful to preserve by asking, so the new event is created
  immediately, same as before this rule existed.
- **A `/join` switch** follows the identical rule: the "already in an
  event, switch?" confirmation only appears when that current event is
  still active; joining while the caller's current event is already
  closed, or while they have none, skips the prompt and joins straight
  through. Confirming (or skipping straight through) then runs
  succession on the event left behind exactly as `/newevent` does.

The candidate pool for succession itself is every other current
participant of the event being left, and the pick follows a strict
order:

1. Prefer participants flagged `trusted` for the event. If that pool is
   non-empty, the winner comes from it exclusively — an untrusted
   participant is never picked over a trusted one, however many
   contributions they have.
2. If no participant is `trusted`, fall back to every participant *not*
   flagged `troll` (this includes anyone neutral, i.e. with no
   `event_trust` row at all).
3. Within whichever pool applies, the participant with the most
   contributions wins — "contributions" here means how many positions
   they currently have a live report at for this event (`COUNT(*)` over
   `passcode_reports`, the same rows a self-correction would have
   deleted and replaced, so it reflects their present standing, not
   every report they've ever sent). A tie among the top contributors is
   broken at random (`domain/succession.ts`'s `pickSuccessor`).
4. If both pools are empty — every remaining participant is flagged
   `troll`, or there are no other participants left at all — there is
   no one to hand the role to. The event is closed instead
   (`events.status = 'closed'`, `events.closed_reason = 'abandoned'`,
   distinct from a normal completion via `/verify`, which records
   `'completed'`), and the departing administrator is told so. No final
   passcode is sent to anyone in this case — an abandoned event never
   had every position settled and store-confirmed, or someone would
   already have run `/verify`.

A successful auto-promotion mirrors `/promote`'s own conventions: the
new administrator is marked `trusted` for the event the same way, and
both people are notified — the departing administrator's own
acknowledgement (whether from `/leave`, `/newevent`, or a confirmed
`/join` switch) now also names who took over, and the new administrator
gets a separate message explaining why they suddenly have the role.

### Reviving an abandoned event

An event closed with `closed_reason = 'abandoned'` (point 4 above —
nobody was eligible to take over) is not necessarily gone for good: the
**next `/join` on its code** reopens it (`status` back to `active`,
`closed_reason` cleared) and installs whoever ran that `/join` as its
new `admin_user_id`, marked `trusted` the same way `/newevent`'s
creator and `/promote`'s target are. This only applies to `abandoned`
closures — a `completed` one (a store-confirmed `/verify`) is
deliberate and final and never reopens; `/join`ing its code is still
rejected the normal way. If the joiner already belongs to a different,
active event, the usual switch-confirmation prompt still applies before
anything happens, worded to say explicitly that accepting will reopen
the event and make them its administrator — becoming an administrator
is a bigger commitment than an ordinary switch, so it shouldn't happen
as a silent side effect of accepting what looks like a plain "do you
want to switch?" question. If that switch departs the joiner from an
event they administered, "Succession on leaving an event" above runs
for it first, same as any other departure.

### Claiming with `/claim`

Unlike `/promote` and `/leave` succession, `/claim` doesn't need the
administrator to act at all — it lets another participant force a
handover if the administrator has simply gone quiet without leaving
(e.g. they're at the bar, deliberately not micromanaging while
attendees work out the passcode themselves, and just haven't touched
the bot in a while). `participants.last_active_at` records the last
time each participant sent any message or tapped any button — touched
by a bot-wide middleware in `bot.ts`, so it isn't limited to command
usage — and `/promote`, `/leave` succession and `/claim` itself all
reset it for whoever just became administrator.

Only participants not flagged `troll` can run `/claim`, and only once
the current administrator has been inactive for at least
`CLAIM_INACTIVITY_MINUTES` (30) minutes in this event
(`domain/claim.ts`). The first `/claim` on an event opens a negotiation
— `admin_claims` holds at most one open row per event — and sends the
administrator a message with two buttons: keep the role, or hand it
over. Every subsequent `/claim` during that same negotiation, from a
different participant, just adds its caller to the candidate pool
(`admin_claim_candidates`) without re-notifying the administrator.

- If the administrator taps **"Keep the role"**, the negotiation is
  discarded and nothing changes.
- If the administrator taps **"Hand it over"**, or doesn't respond
  within `CLAIM_RESOLUTION_MINUTES` (5) minutes, the negotiation
  resolves: a successor is picked from the candidate pool using the
  exact same rule as `/leave` succession (trusted preferred, then most
  contributions, random tie-break — `pickSuccessor`, restricted to just
  this pool via `db/claims.ts`'s `getClaimCandidates`), marked
  `trusted`, and notified; the administrator's original message is
  edited to confirm what happened.
- There is no background timer for the 5-minute grace period — this
  project has no long-running process to run one in (see Platform).
  Resolving on timeout is instead triggered lazily by the *next*
  `/claim` call for that event once the grace period has elapsed:
  whoever runs it first after the deadline passes causes the stale
  negotiation to resolve (in favor of the accumulated pool, not
  necessarily them specifically) before their own request is
  considered. `/claim`'s own reply tells a claimant they can simply run
  it again after the wait to force the outcome through, since that's
  the only thing that actually makes it happen.
- Tapping a button after the negotiation has already resolved the other
  way — a natural race between "Keep the role" and a
  timeout-triggering `/claim` — is handled gracefully: whichever side
  loses the race finds no open negotiation left and says so, instead of
  double-resolving anything.

## Live updates

When an agent joins an event, the bot sends them a status message and
stores its `message_id` in `participants.status_message_id`. Every time
the passcode state changes (a new candidate, a resolution), the bot edits
that same message for every current participant of the event **except
those currently flagged `troll`**, who are skipped entirely — this is
what keeps the chat usable during an hour-long event with dozens of
reports, and what makes a `troll` flag actually silence someone instead
of just being a note in a database.

This in-place edit is not a reliable way to make sure everyone actually
*sees* the final passcode, though: in a 1:1 chat, every report a
participant sends is itself a new outgoing message, which pushes the
bot's single edited status message further up their own scrollback each
time — an active participant can easily bury it without noticing. For
that reason, closing the event via `/verify` sends a brand new message
to every participant instead of editing — again except anyone flagged
`troll`, who receives neither this nor any further live update.

A participant can pull the live view back down themselves at any time
by running `/status`: rather than sending a disconnected,
one-off snapshot, it sends a brand new message and re-points
`participants.status_message_id` at it, so every future live update
edits *that* message from then on. The old message is left as it was
(now just a stale snapshot) and stops being touched. This is what makes
`/status` useful mid-event even for someone who already has a live
status message — it doesn't just show the state, it relocates where
future updates land.

Deliveries to a whole event go through `forEachRecipient`
(`services/broadcast.ts`), which skips trolls and carries on when a
single delivery fails, e.g. because that participant blocked the bot.

## Internationalization

Every user has an independent, persistent language preference
(`users.language`), defaulting to their Telegram `language_code` when it
is one of the supported languages (`en`, `ca`, `es`, `fr`, `gl`, `eu`,
`pt`, `it`, `de`),
else `en`.
`/language <code>` changes it. The change is **not retroactive**: already
sent messages are left as they were; only messages sent after the change
use the new language.

Bot text lives in a small translation catalog keyed by message id and
language, e.g. `t("event.created", lang, { code, pattern })`. Every
user-facing string must go through it — no hardcoded language in handler
code.

Event creation is special: right after creating the event and *before*
auto-joining the creator to it, `/newevent` automatically sends the
**shareable join text** (meant to be pasted into an external group chat)
in the creator's own language. That automatic message always names the
code explicitly, since at that point the creator isn't a participant
yet. `/newevent` also marks the creator `trusted` for the event it just
created, as if they had run `/trust` on themselves — the same person
everyone else already trusts enough to organize the event starts out
with their reports counted as trusted in `/resolve`'s candidate
listing, with no separate step required.

The share text can be regenerated later, in a different language,
via `/sharetext [code] [lang]` — `[lang]` defaults to the caller's own
language, and `[code]` defaults to the caller's *current* event once
they have one (a bare `/sharetext` or `/sharetext <lang>` both resolve
the code that way). This is why share-text rendering
(`domain/shareText.ts`) is a separate, callable operation, not just a
side effect baked into `/newevent`'s handler — `/newevent` calls the
same functions `/sharetext` does.

The share text is actually sent as **two separate messages**, both from
`/sharetext` and from `/newevent`'s automatic copy: the shareable block
itself (bot mention + `/join` code, followed by an italicized hint on
tapping the code to copy it and then tapping the bot's name to send
it), meant to be forwarded or pasted as-is, followed by a second,
italicized note message. Keeping the language note in its own message
means it doesn't tag along if the first message is forwarded on its
own — it's for whoever ran the command, not for whoever they share the
invite with.

The note message carries an inline keyboard with one button per
supported language other than the one it's currently written in, all
on a single row and each labelled with the bare two-letter ISO code
(`EN`, `CA`, `ES`, `FR`, `GL`, `EU`) rather than the full language name,
so the keyboard stays compact on a phone screen. This exists because typing
out `/sharetext <lang>` is easy on desktop, where Tab-completing a
suggested command just fills the input box, but
awkward on mobile, where tapping a suggested command sends it
immediately with no room left to add a parameter — a real problem for
an outdoor, phone-only event like IFS. Tapping a button re-sends the
whole invite (shareable block + a fresh note, now excluding that
language) via the same `sendShareText` function `/sharetext` and
`/newevent` already call, in the picked language. The event id travels
directly in the button's `callback_data` (see the `/submit` confirmation
buttons above for the same convention) rather than being resolved from
the tapper's *current* event, so a language switch always regenerates
the invite for the event the tapped note was actually about — even if
the tapper has since left it or joined another one.

A participant who joins via a plain `/join <code>` doesn't get the
share text automatically the way the creator does — they get a lighter
nudge instead, right after joining, pointing them at `/sharetext` (with
no code and no language mentioned) in case they want to help spread the
word too.

## Command reference (developer-facing)

| Command | Who | Purpose |
|---|---|---|
| `/start`, `/help` | anyone | Onboarding / command list. |
| `/language <code>` | anyone | Set own interface language. |
| `/newevent <name> [\| <pattern>]` | anyone | Create an event (default pattern `XXX99*999XX`); auto-sends the shareable join text, then joins its creator — now the event's first administrator — and marks them trusted. If the creator currently belongs to a still-active event (administering it or not), asks to confirm first — declining creates nothing at all — then runs the same succession `/leave` would on it (see Succession on leaving an event). |
| `/sharetext [code] [lang]` | anyone | (Re)generate the shareable join text — `code` defaults to your current event, `lang` to your own. |
| `/join <code>` | anyone | Join an event (confirmation prompt only if your current event is still active — skipped if you have none, or it's already closed). A code closed as abandoned reopens and hands you its administrator role instead of being rejected (see Reviving an abandoned event); switching away from an event you administered runs succession on it first. |
| `/leave` | participant | Leave the current event. If you're the administrator, hands the role to another participant automatically (see Administrator succession), or closes the event as abandoned if no one is eligible. |
| `/current` | anyone | Show the current event: its name, join code, pattern, participant count and current administrator (`@username`, or a placeholder if they have none set — plus a marker if that's you). |
| `<position> <value>` or `/submit <position> <value>` | participant | Report a slot's value; may trigger a Sí/No confirmation (see Conflict handling). |
| `<position>` alone or `/submit <position>` (no value) | participant | Remove your own report at that position, if any; no confirmation, the response names the value removed. |
| `/photo [<position>]` | participant | Send the photo of a position again, or all of them (see Portal photos). |
| *(an image)* | administrator | Sent as a photo or an image file: cut it into portal photos and, once confirmed, share them. |
| `/status` | participant | On-demand snapshot (progress + variant passcode blocks/conflicts); also relocates the live-update target to this new message. |
| `/resolve <position> [<value \| @user>]` | administrator | Fix the canonical value for a position, optionally by pointing at who reported it; with no value, lists current candidates as tap-to-resolve buttons. |
| `/resolve` (no arguments) | administrator | Walk through every position still in disagreement, one at a time, resolving each via its buttons before moving to the next; once none are left, points the administrator at `/verify` — full consensus alone never closes the event. |
| `/unresolve <position>` | administrator | Reopen a resolved position. |
| `/trust <user>` | administrator | Flag a participant as trusted. |
| `/troll <user>` | administrator | Discard a participant's contributions from candidates and stop sending them live/final updates, for this event only. |
| `/untrust <user>` | administrator | Clear a participant's trust flag back to neutral; if they were `troll`, also catches their status message up to the current passcode state in one refresh. |
| `/kick <user>` | administrator | Remove a participant from the event. |
| `/promote <user>` | administrator | Hand the administrator role to another participant, who must already be in the event; marks them trusted the same way `/newevent` does for its own administrator. |
| `/claim` | participant | Try to take over as administrator; only works once the current one has been inactive 30+ minutes, and gives them 5 minutes to accept, decline, or say nothing (see Administrator succession). |
| `/verify <passcode>` | administrator | The only way to complete and close an event: match a store-confirmed passcode against current candidates to resolve every position at once, then push a **new** message (not an edit) with the final passcode to every participant and freeze the event; reports back instead if no combination matches or more than one does (see "Confirming a store-validated passcode with `/verify`"). |
| `/privacy` | anyone | Link to the privacy page (see Personal data). |
| `/delete` | anyone | Delete the caller's data, after confirming, and block them for 24 hours (see Personal data). |
| `/events` | anyone | List every event the caller has ever been a participant of — current one first, then past ones most-recently-left first — each tagged with whether it's their current one and whether they're its administrator (see `participant_history`). Not the same as who currently holds `admin_user_id`: that field survives a closure untouched, so it can keep naming someone long after they've moved on. |

Letters and word slots are always **displayed uppercase**; input is
accepted in any case and normalized on the way in.

## Conventions specific to this project

- TypeScript, strict mode. Module system matches whatever `wrangler`
  expects for Workers (ESM).
- All D1 access goes through a small repository module per table — no
  raw SQL scattered across command handlers.
- Command handlers stay thin: parse input, call the repository/service
  layer, call `t(...)` for output. Business logic (pattern parsing,
  conflict expansion, variant capping, trust filtering, language
  fallback) lives in dedicated, unit-testable functions, not inline in
  handlers.
- Never log a raw grammY `BotError` or `Context` (e.g. `console.error(err)`):
  `Context.api` carries the bot token in plain text, so dumping the
  whole object leaks it into Worker logs. Log a sanitized summary
  instead — just `err.message` (a plain string), never the error object
  itself. Note `bot.catch(...)` is **not** the place to do this: it only
  fires for long polling (see `Bot.handleUpdates` vs. `Bot.handleUpdate`
  in grammY's source) and is silently inert in webhook mode. For a
  webhook-based bot like this one, wrap the call to the
  `webhookCallback(...)`-produced handler in `src/index.ts`'s route in a
  try/catch instead — that's where `handleUpdate()`'s rejection actually
  surfaces — and still return 200 from the catch branch so Telegram
  doesn't retry the same failing update forever.
- **Tests** live in `test/` and run with `npm test` (Vitest, inside the
  Workers runtime, on a throwaway D1 database built from the real
  migrations). Tests under `test/bot/` drive the real bot through
  `test/telegram.ts`, which replaces only the Telegram API. They never
  read `.dev.vars` or reach the network. Every behavior change comes
  with a test, and `npm run typecheck` and `npm test` must both pass;
  GitHub runs them on every push (`.github/workflows/test.yml`).
- D1 schema changes go through `wrangler d1 migrations` files under
  `migrations/`, never hand-edited against a live database.
- `scripts/reset-db.sql` (`npm run db:reset:local` / `:remote`) wipes
  every table for manual testing before real events exist; keep this
  only usable pre-launch, not as a general-purpose prod reset tool.
  `scripts/seed-fake-data.sql` (`npm run db:seed:local` / `:remote`)
  inserts a `TESTER` event with fake reports (including a few
  disagreeing positions) so a real account can `/join TESTER` and see
  `/status` render discrepancies solo. Its fake users (negative ids)
  deliberately get no `participants` row — see the script's own comment
  for why a fake `chat_id` there would break real participants' live
  updates.
- **Any change to the bot's user-facing behavior** — a new command, a
  changed command signature, a changed flow, a changed rule around
  confirmations/trust/resolution/etc. — must be reflected in the same
  change: every README (`README.md`, `README.ca.md`, `README.es.md`,
  `README.fr.md`, `README.gl.md`, `README.eu.md`) **and** the landing
  page (`src/landing.ts`). None of
  these are optional follow-ups; a behavior change isn't done until all
  of them agree with the code.

## Personal data

- `/privacy` (`src/privacy.ts`) tells users what is stored, who sees it,
  for how long and how to delete it. Any change to that must update the
  page in every language, and its date.
- `/delete` (`db/privacy.ts`) deletes a user after they confirm it. If
  they administer an active event, succession runs first, as on `/leave`.
  The reports, trust flags, resolutions and uploads that an event needs
  move to a random negative user id with no name, so support counts and
  discarded contributions don't change.
- **A new table or column that identifies a user must be handled in
  `deleteUserData`.** `test/bot/privacy.test.ts` looks for traces of the
  user in every table, so add the new data to its scenario too.
- **24-hour block**: whoever deletes their data can't use the bot for
  `DELETION_BLOCK_HOURS`, so nobody can use `/delete` to get rid of a
  `troll` flag and rejoin the same event, or any other that Saturday.
  `/delete` says so before asking to confirm. `getOrCreateUser` throws
  `DeletedUserError` instead of creating them, and `bot.ts` replies with
  the hours left. Every handler must therefore go through `ensureUser`.
- The block keeps only the Telegram id and when it ends, in
  `deleted_users`. Never add anything there that links it to the
  anonymous user, not even a matching timestamp. An hourly cron trigger
  deletes the expired rows.
- After that, they are a new user: trust flags and the daily upload count
  start from scratch.

## Trademark notice

The logo contains the Ingress emblem, which
[Ingress's fan-site guidelines](https://support.ingress.com/hc/en-us/articles/41140416541851-Brand-and-Fan-site-Guidelines)
allow only on non-commercial sites that say at once that they are
unofficial. So the landing page (header and footer), every README and
`/start` carry the notice (`notice.*` in the translation catalog); keep it,
and don't add advertising.

## Status

Deployed and live at `@ifs_relay_bot`, running on the
`ifspasscoderelay.grifwl.blue` Worker described above. Every command in
the "Command reference" table is implemented. See `README.md` for the
setup guide (now fully completed for this deployment) if standing up
another instance.
