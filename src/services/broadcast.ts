import type { Api } from "grammy";
import { listParticipantsWithLanguage, setStatusMessageId } from "../db/participants.js";
import { getEventTrustMap } from "../db/passcode.js";
import type { IfsEvent, Participant } from "../domain/types.js";
import type { SupportedLanguage } from "../i18n/index.js";
import { loadPasscodeState, renderPasscodeState, renderStatus } from "./passcodeView.js";

/** A participant to deliver something to, and the language to do it in. */
type Recipient = Awaited<ReturnType<typeof listParticipantsWithLanguage>>[number];

/**
 * Puts an already rendered status text in front of one participant: edits
 * the message stored in `participants.status_message_id` if there is one,
 * otherwise sends a fresh message and records its id.
 */
async function deliverStatusText(api: Api, db: D1Database, participant: Participant, text: string): Promise<void> {
  if (participant.statusMessageId) {
    try {
      await api.editMessageText(participant.chatId, participant.statusMessageId, text, { parse_mode: "HTML" });
    } catch {
      // Telegram errors on a no-op edit (identical text) or a deleted
      // message; neither is worth surfacing anywhere.
    }
    return;
  }

  const sent = await api.sendMessage(participant.chatId, text, { parse_mode: "HTML" });
  await setStatusMessageId(db, participant.userId, sent.message_id);
}

/**
 * Sends or updates a single participant's live status message. `api` is
 * whatever the calling handler already has as `ctx.api`. To update a
 * whole event use `broadcastPasscodeUpdate`, which reads its state only
 * once.
 */
export async function deliverStatus(
  api: Api,
  db: D1Database,
  event: IfsEvent,
  participant: Participant,
  lang: SupportedLanguage
): Promise<void> {
  await deliverStatusText(api, db, participant, await renderStatus(db, event, lang));
}

/**
 * Sends a brand-new status message and makes it the new live-update
 * target for this participant, replacing whatever message id was
 * stored before. Used by `/status` so a participant can pull the live
 * view back down to the bottom of their chat once the original message
 * has scrolled out of easy reach, instead of being stuck editing a
 * message buried far above.
 */
export async function refreshStatusMessage(
  api: Api,
  db: D1Database,
  event: IfsEvent,
  participant: Participant,
  lang: SupportedLanguage
): Promise<void> {
  const text = await renderStatus(db, event, lang);
  const sent = await api.sendMessage(participant.chatId, text, { parse_mode: "HTML" });
  await setStatusMessageId(db, participant.userId, sent.message_id);
}

/**
 * Runs `deliver` for every current participant of an event, skipping
 * anyone currently flagged `troll` (see CLAUDE.md "Live updates" and
 * "Trust & moderation").
 *
 * A failed delivery is logged and skipped: someone who blocked the bot
 * must not keep everybody after them from getting their message.
 */
export async function forEachRecipient(
  db: D1Database,
  event: IfsEvent,
  deliver: (participant: Participant, lang: SupportedLanguage) => Promise<unknown>
): Promise<void> {
  await deliverToAll(await listRecipients(db, event), deliver);
}

/** Every current participant of an event who isn't flagged `troll`, with their language. */
async function listRecipients(db: D1Database, event: IfsEvent): Promise<Recipient[]> {
  const [participants, trustMap] = await Promise.all([
    listParticipantsWithLanguage(db, event.id),
    getEventTrustMap(db, event.id),
  ]);
  return participants.filter(({ participant }) => trustMap.get(participant.userId) !== "troll");
}

/** Runs `deliver` for each recipient in turn, logging and skipping failures. */
async function deliverToAll(
  recipients: Recipient[],
  deliver: (participant: Participant, lang: SupportedLanguage) => Promise<unknown>
): Promise<void> {
  for (const { participant, language } of recipients) {
    try {
      await deliver(participant, language);
    } catch (err) {
      console.error(`Delivery to a participant failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

/**
 * Updates every participant's live status message after the passcode state
 * changes.
 *
 * The state is the same for everyone, so it is read from D1 once and
 * rendered once per language. Reading it per participant instead makes
 * the rows read grow with participants x reports, which is enough for a
 * handful of events to use up D1's daily free limit.
 */
export async function broadcastPasscodeUpdate(api: Api, db: D1Database, event: IfsEvent): Promise<void> {
  const [state, recipients] = await Promise.all([loadPasscodeState(db, event), listRecipients(db, event)]);
  const textByLanguage = new Map<SupportedLanguage, string>();

  await deliverToAll(recipients, async (participant, lang) => {
    const text = textByLanguage.get(lang) ?? renderPasscodeState(state, lang);
    textByLanguage.set(lang, text);
    await deliverStatusText(api, db, participant, text);
  });
}
