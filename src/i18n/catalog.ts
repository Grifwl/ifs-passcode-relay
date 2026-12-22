type Params = Record<string, string | number | boolean | null>;
type Message = (params: Params) => string;

const en = {
  "common.genericError": () => "Something went wrong. Please try again.",
  "usage.alert": (p) =>
    `The bot has used ${p.reads}% of today's free database reads and ${p.writes}% of the writes. At 100% it stops working for everyone until 00:00 UTC. Upgrading to Cloudflare's paid plan usually lifts the limit within minutes.`,
  "common.eventNotFound": () => "No active event found with that code.",
  "common.eventClosed": () => "That event is closed.",

  "notice.unofficial": () => "Unofficial fan project",
  "notice.trademark": () =>
    "Ingress is a trademark of Niantic Spatial. This project is not affiliated with or endorsed by Niantic Spatial.",
  "start.welcome": () =>
    "Welcome! This bot helps a group of Ingress First Saturday attendees build a shared event passcode in real time.\n\n" +
    "Use /join <code> to join an event someone already created, or /newevent to start one yourself. Send /help to see every command.",
  "help.text": () =>
    "Commands:\n" +
    "/language <code> - set your language (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <name> [| <pattern>] - create an event\n" +
    "/sharetext [code] [lang] - get an invite message to share (defaults to your current event)\n" +
    "/join <code> - join an event\n" +
    "/leave - leave your current event\n" +
    "/current - show your current event, its administrator and participant count\n" +
    '"<position> <value>" or /submit - report a value\n' +
    '"<position>" alone (no value) - remove your own report at that position\n' +
    "/status - show the current passcode\n" +
    "/photo [<position>] - get the photo of a portal, or all of them\n" +
    "/resolve <position> [<value|@user>] - settle a disagreement, or list current candidates as buttons (administrator)\n" +
    "/resolve - go through every position still in disagreement, one at a time (administrator)\n" +
    "/unresolve <position> - reopen a resolved position (administrator)\n" +
    "/trust, /troll, /untrust <@user> - moderate a participant (administrator)\n" +
    "/kick <@user> - remove a participant (administrator)\n" +
    "/promote <@user> - hand the administrator role to another participant (administrator)\n" +
    "/claim - take over as administrator if the current one has been inactive a while\n" +
    "/verify <passcode> - confirm a store-validated passcode, resolve every position from it and close the event (administrator)\n" +
    "/events - list every event you've been part of, current or past\n" +
    "/privacy - what the bot stores about you\n" +
    "/delete - delete your data",

  "language.usage": () => "Usage: /language <code>. Supported: en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" isn't a supported language. Supported: en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "Your language is now set to English.",

  "newevent.usage": (p) =>
    `Usage: /newevent <name> or /newevent <name> | <pattern>. Default pattern: ${p.defaultPattern}. ` +
    `The "|" separates the name from the pattern, e.g.: /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "That pattern isn't valid: it can only contain X (letter), 9 (digit) and * (word).",
  "newevent.confirmLeaveUnresolved": (p) =>
    `You're currently in "${p.currentEventName}", which hasn't been verified yet. Creating a new event will leave it. Continue?`,
  "newevent.confirmYesButton": () => "Yes, create it",
  "newevent.confirmNoButton": () => "Cancel",
  "newevent.cancelled": () => "Cancelled — no event was created.",
  "newevent.expired": () => "That request is no longer available — send /newevent again if you still want to create it.",
  "newevent.confirmed": () => "Got it — creating your new event and leaving the previous one.",
  "newevent.created": (p) =>
    `Event "${p.name}" created. Join code: ${p.code}\nPattern: ${p.pattern}\n` +
    `You've been joined automatically and marked as trusted. Report what you find as "<position> <value>", e.g. "6 GLYPH".\n\n` +
    `Share (or forward) the message below with the event's group, or with anyone you want to help solve the passcode:`,

  "sharetext.text": (p) => `Join the passcode relay for "${p.name}": open the bot ${p.bot} and send:`,
  "sharetext.tapToCopy": () =>
    "Tap the command above to copy it, then tap the bot's name to open a conversation with it. If it's your first time there, tap Start first; then paste the command and send it.",
  "sharetext.otherLanguages": () => "Need this in another language?\nTap below.",
  "sharetext.noCurrentEvent": () => "You're not in an event. Specify a code: /sharetext <code> [lang].",

  "join.usage": () => "Usage: /join <code>.",
  "join.confirmSwitch": (p) => `You're already in "${p.currentEventName}". Switch to "${p.newEventName}"?`,
  "join.confirmSwitchRevive": (p) =>
    `You're already in "${p.currentEventName}". "${p.newEventName}" is closed with no administrator — switching will reopen it and make you its administrator. Continue?`,
  "join.confirmYesButton": () => "Yes, switch",
  "join.confirmNoButton": () => "Cancel",
  "join.switched": (p) => `Switched to "${p.name}".`,
  "join.joined": (p) => `Joined "${p.name}". Report what you find as "<position> <value>", e.g. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" was closed with no administrator — you've reopened it and are now its administrator. Report what you find as "<position> <value>", e.g. "6 GLYPH".`,
  "join.shareHint": () => "Want to help others find this event? Run /sharetext to get an invite message to share.",
  "join.alreadyInThisEvent": (p) => `You're already in "${p.name}".`,
  "join.cancelled": (p) => `Cancelled — you're still in "${p.name}".`,

  "leave.notInEvent": () => "You're not currently in any event.",
  "leave.left": (p) => `Left "${p.name}".`,
  "leave.leftPromoted": (p) => `Left "${p.name}". ${p.successor} is now its administrator.`,
  "leave.autoPromoted": (p) =>
    `You are now the administrator of "${p.name}" — its previous administrator left. Send /help to see the commands you can now use.`,
  "leave.closedAbandoned": (p) =>
    `Left "${p.name}". No one left in the event was eligible to take over as administrator, so it's been closed as unfinished.`,
  "leave.anotherParticipant": () => "Another participant",

  "current.notInEvent": () => "You're not currently in any event. Use /join <code> or /newevent to start one.",
  "current.info": (p) =>
    `Current event:\n` +
    `• Name: ${p.name}\n` +
    `• Join code: ${p.code}\n` +
    `• Passcode pattern: ${p.pattern}\n` +
    `• Participants: ${p.participantCount}\n` +
    `• Current administrator: ${p.admin}`,
  "current.adminNoUsername": () => "(no public @username)",
  "current.you": () => " (you)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} known`,
  "status.supportCount": (p) => `Supported by ${p.count}`,
  "status.supportedBy": (p) => `Supported by ${p.count} — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Too many open possibilities right now (${p.count}). Ask the event's administrator to /resolve some positions.`,
  "status.moreVariants": (p) => `+${p.count} more possibilities — ask the event's administrator to /resolve some positions.`,

  "slotType.letter": () => "a letter",
  "slotType.digit": () => "a digit",
  "slotType.word": () => "a word",

  "common.notInEvent": () => "You're not in an event. Use /join <code> first.",
  "common.notAdmin": () => "Only the event's administrator can do that.",
  "common.userNotFound": () => "Couldn't find that participant. Use their @username or the name shown in /status.",
  "common.invalidPosition": (p) => `Position must be a number between 1 and ${p.max}.`,

  "submit.usage": () =>
    'Send it as "<position> <value>" (or /submit <position> <value>) to report a value, ' +
    'or just "<position>" with no value to remove your own report there.',
  "submit.recorded": (p) => `Recorded: position ${p.position} = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Updated: position ${p.position} is now "${p.value}" (it was "${p.previous}").`,
  "submit.selfRemoved": (p) => `Removed: your value "${p.value}" for position ${p.position} is no longer reported.`,
  "submit.nothingToRemove": (p) => `You hadn't reported anything at position ${p.position}.`,
  "submit.alreadyRecorded": (p) => `Already recorded: position ${p.position} = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `Position ${p.position} is already confirmed as "${p.value}" by the event's administrator. Noted anyway.`,
  "submit.confirmOtherConflict": (p) =>
    `Position ${p.position} already has "${p.existing}" reported by someone else. Also record "${p.value}"?`,
  "submit.confirmTypeMismatch": (p) =>
    `Position ${p.position} expects ${p.expected}, but "${p.value}" doesn't look like one. Record it anyway?`,
  "submit.confirmYesButton": () => "Yes, record it",
  "submit.confirmNoButton": () => "Discard",
  "submit.cancelled": () => "Discarded — nothing recorded.",

  "photo.caption": (p) => `Position ${p.position}`,
  "photo.none": () =>
    "This event has no portal photos yet. Its administrator can add them by sending me the image that shows them all.",
  "photos.adminOnly": () => "Only the event's administrator can send the image with the portal photos.",
  "photos.notImage": () =>
    "That file isn't an image. Send the image with the portal photos as a photo or as an image file.",
  "photos.tooBig": () => "That image is too big: the limit is 20 MB.",
  "photos.limitReached": () => "You've reached the limit of images for now.",
  "photos.processing": () => "Got it. Looking for the portal photos…",
  "photos.confirm": (p) =>
    `I found ${p.count} photos, one per position. Check that they're complete and in the right order. Share them with everyone?`,
  "photos.mismatch": (p) =>
    `I found ${p.count} photos, but the passcode has ${p.expected} positions, so I can't tell which is which. Share the whole image instead?`,
  "photos.failed": () => "I couldn't cut up that image. Share it whole instead?",
  "photos.confirmButton": () => "Yes, share them",
  "photos.wholeButton": () => "Share the whole image",
  "photos.discardButton": () => "Discard",
  "photos.shared": () =>
    "Photos shared. Everyone gets the first one they need now, and the next one after each report.",
  "photos.sharedWhole": () => "Image shared with everyone.",
  "photos.discarded": () => "Discarded — nothing was shared.",
  "photos.alreadySettled": () => "This image has already been dealt with.",
  "join.photoHint": () =>
    "Portal photos: send /photo 5 to get the one for position 5, or /photo to get them all. After each report I'll send you the next one.",
  "newevent.photoHint": () =>
    "Do you have the image with all the portal photos? Forward me the message with it, or send me the original as a file if you have it. I'll cut it up and share the photos with everyone.",

  "resolve.usage": () =>
    "Usage: /resolve <position> <value>, /resolve <position> @user, /resolve <position> to list current candidates, or /resolve alone to go through every position in disagreement.",
  "resolve.userNoReport": (p) => `That user hasn't reported anything at position ${p.position}.`,
  "resolve.done": (p) => `Position ${p.position} resolved to "${p.value}".`,
  "resolve.noCandidates": (p) => `No one has reported anything at position ${p.position} yet.`,
  "resolve.candidatesHeader": (p) => `Position ${p.position} — reported values:`,
  "resolve.candidateLine": (p) => `"${p.value}" — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(The number in parentheses is how many of those supporters are trusted.)",
  "resolve.candidatesPrompt": () => "Tap a button below to resolve to that value.",
  "resolve.allHeader": (p) => `${p.count} positions still in disagreement. Next: position ${p.position} — reported values:`,
  "resolve.allDone": () =>
    "No positions are currently in disagreement. That's not the same as verified, though — once you've tested a passcode at the game's redeem screen, confirm it with /verify <passcode> to finalize and close the event.",

  "unresolve.usage": () => "Usage: /unresolve <position>.",
  "unresolve.notResolved": (p) => `Position ${p.position} isn't resolved.`,
  "unresolve.done": (p) => `Position ${p.position} reopened.`,

  "trust.usage": () => "Usage: /trust <@username>.",
  "trust.done": (p) => `${p.name} is now marked as trusted.`,
  "troll.usage": () => "Usage: /troll <@username>.",
  "troll.done": (p) => `${p.name}'s reports are now excluded from this event.`,
  "untrust.usage": () => "Usage: /untrust <@username>.",
  "untrust.done": (p) => `${p.name}'s trust flag has been cleared.`,

  "kick.usage": () => "Usage: /kick <@username>.",
  "kick.done": (p) => `${p.name} has been removed from the event.`,
  "kick.notInEvent": (p) => `${p.name} isn't currently in this event.`,

  "promote.usage": () => "Usage: /promote <@username>.",
  "promote.cannotSelf": () => "You're already the event's administrator.",
  "promote.notParticipant": (p) => `${p.name} isn't currently in this event.`,
  "promote.done": (p) => `${p.name} is now this event's administrator. You remain a participant.`,
  "promote.youAreNow": (p) => `You are now the administrator of "${p.name}". Send /help to see the commands you can now use.`,

  "claim.cannotSelf": () => "You are already this event's administrator.",
  "claim.notEligible": () => "You're not eligible to claim this event's administrator role.",
  "claim.joinedQueue": () => "You've joined the queue to take over as administrator if the current one doesn't respond.",
  "claim.alreadyQueued": () => "You're already waiting for the administrator's response.",
  "claim.adminRecentlyActive": (p) =>
    `The administrator has been active in the last ${p.minutes} minutes, so you can't claim the role yet. Try again later.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant} wants to take over as administrator of "${p.name}", since you haven't been active in a while. Keep the role, or hand it over?`,
  "claim.keepButton": () => "Keep the role",
  "claim.acceptButton": () => "Hand it over",
  "claim.opened": (p) =>
    `The administrator has been notified and has ${p.minutes} minutes to respond. If they don't, run /claim again after that to force the handover.`,
  "claim.kept": (p) => `You've kept the administrator role for "${p.name}".`,
  "claim.handedOver": (p) => `You've handed over the administrator role for "${p.name}".`,
  "claim.handedOverTimeout": (p) =>
    `Since you didn't respond in time, the administrator role for "${p.name}" has been handed over automatically.`,
  "claim.becameAdmin": (p) =>
    `You are now the administrator of "${p.name}" after claiming the role due to inactivity. Send /help to see the commands you can now use.`,
  "claim.alreadyResolved": () => "This request has already been resolved.",

  "verify.usage": () => "Usage: /verify <passcode>. Paste the exact passcode the game confirmed as correct when redeemed.",
  "verify.matched": () => "Passcode confirmed — every position has been resolved to match it. Closing the event…",
  "verify.stillUnresolved": (p) => `Resolve these positions first: ${p.positions}.`,
  "verify.finalMessage": (p) => `Final passcode for "${p.name}":`,
  "verify.closed": () => "Event closed. Final passcode sent to every participant.",
  "verify.noMatch": () =>
    "That passcode doesn't match any combination of currently reported values. Double-check what you pasted — it may also mean a candidate is missing.",
  "verify.ambiguous": () =>
    "That passcode matches more than one possible combination of currently reported values, so it can't tell which one is right on its own. Resolve some positions manually first.",
  "verify.overwhelmed": () =>
    "There are too many open possibilities to check right now. Resolve some positions manually first, then try /verify again.",

  "privacy.link": (p) => `What I store about you, who can see it and how to delete it: ${p.url}`,
  "delete.confirm": () =>
    "Delete your data? I'll take you out of your current event and delete your account, username, language and history. If you're its administrator, someone else will take over, or it will be closed if nobody can.\n\nThe values you reported stay, without your name. This can't be undone.\n\n⚠️ You won't be able to use me again for 24 hours: you can't rejoin this event or join another one, and you won't receive the passcode. During that time I keep only your Telegram id, to apply the block, and then I delete it too.",
  "delete.confirmYesButton": () => "Yes, delete it",
  "delete.confirmNoButton": () => "Cancel",
  "delete.cancelled": () => "Cancelled — nothing was deleted.",
  "delete.done": () => "Done: your data has been deleted. You'll be able to use me again in 24 hours, starting from scratch.",
  "delete.blocked": (p) => `You deleted your data, so you can't use me for now. You can come back in ${p.hours} h, starting from scratch.`,

  "events.none": () => "You haven't participated in any event yet.",
  "events.list": (p) => `Your events:\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "active" : p.reason === "completed" ? "closed, completed" : p.reason === "abandoned" ? "closed, abandoned" : "closed";
    if (p.isCurrent) status += ", current";
    const suffix = p.isAdmin ? " — you're the administrator" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
} satisfies Record<string, Message>;

export type MessageKey = keyof typeof en;
type Catalog = Record<MessageKey, Message>;

const ca: Catalog = {
  "common.genericError": () => "S'ha produït un error. Torna-ho a provar.",
  "usage.alert": (p) =>
    `El bot ha gastat el ${p.reads}% de les lectures gratuïtes d'avui de la base de dades i el ${p.writes}% de les escriptures. Al 100% deixa de funcionar per a tothom fins a les 00:00 UTC. Passar al pla de pagament de Cloudflare sol eliminar el límit en pocs minuts.`,
  "common.eventNotFound": () => "No s'ha trobat cap esdeveniment actiu amb aquest codi.",
  "common.eventClosed": () => "Aquest esdeveniment està tancat.",

  "notice.unofficial": () => "Projecte de fans no oficial",
  "notice.trademark": () =>
    "Ingress és una marca de Niantic Spatial. Aquest projecte no està afiliat a Niantic Spatial ni en té el suport.",
  "start.welcome": () =>
    "Benvingut! Aquest bot ajuda un grup d'assistents a un Ingress First Saturday a construir el passcode de l'esdeveniment en temps real.\n\n" +
    "Fes servir /join <codi> per unir-te a un esdeveniment que algú ja ha creat, o /newevent per crear-ne un tu mateix. Envia /help per veure totes les comandes.",
  "help.text": () =>
    "Comandes:\n" +
    "/language <codi> - estableix el teu idioma (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <nom> [| <patró>] - crea un esdeveniment\n" +
    "/sharetext [codi] [idioma] - obté un text d'invitació per compartir (per defecte, el teu esdeveniment actual)\n" +
    "/join <codi> - uneix-te a un esdeveniment\n" +
    "/leave - surt de l'esdeveniment actual\n" +
    "/current - mostra l'esdeveniment actual, qui l'administra i el nombre de participants\n" +
    '"<posició> <valor>" o /submit - reporta un valor\n' +
    '"<posició>" sola (sense valor) - elimina el teu report en aquella posició\n' +
    "/status - mostra el passcode actual\n" +
    "/photo [<posició>] - rep la foto d'un portal, o totes\n" +
    "/resolve <posició> [<valor|@usuari>] - resol una discrepància, o llista els valors reportats com a botons (administrador)\n" +
    "/resolve - repassa totes les posicions encara en discrepància, una per una (administrador)\n" +
    "/unresolve <posició> - reobre una posició resolta (administrador)\n" +
    "/trust, /troll, /untrust <@usuari> - modera un participant (administrador)\n" +
    "/kick <@usuari> - expulsa un participant (administrador)\n" +
    "/promote <@usuari> - cedeix el rol d'administrador a un altre participant (administrador)\n" +
    "/claim - assumeix el càrrec d'administrador si l'actual fa temps que és inactiu\n" +
    "/verify <passcode> - confirma un passcode validat a la botiga, resol totes les posicions a partir d'ell i tanca l'esdeveniment (administrador)\n" +
    "/events - llista tots els esdeveniments en què has participat, actuals o passats\n" +
    "/privacy - què desa el bot sobre tu\n" +
    "/delete - esborra les teves dades",

  "language.usage": () => "Ús: /language <codi>. Suportats: en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" no és un idioma suportat. Suportats: en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "El teu idioma ara és el català.",

  "newevent.usage": (p) =>
    `Ús: /newevent <nom> o /newevent <nom> | <patró>. Patró per defecte: ${p.defaultPattern}. ` +
    `El "|" separa el nom del patró, p. ex.: /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "Aquest patró no és vàlid: només pot contenir X (lletra), 9 (número) i * (paraula).",
  "newevent.confirmLeaveUnresolved": (p) =>
    `Ara mateix ets a "${p.currentEventName}", que encara no s'ha verificat. Crear un esdeveniment nou el deixarà enrere. Vols continuar?`,
  "newevent.confirmYesButton": () => "Sí, crea'l",
  "newevent.confirmNoButton": () => "Cancel·la",
  "newevent.cancelled": () => "Cancel·lat — no s'ha creat cap esdeveniment.",
  "newevent.expired": () => "Aquesta sol·licitud ja no està disponible — torna a enviar /newevent si encara el vols crear.",
  "newevent.confirmed": () => "Entesos — creant el teu esdeveniment nou i deixant l'anterior.",
  "newevent.created": (p) =>
    `Esdeveniment "${p.name}" creat. Codi d'accés: ${p.code}\nPatró: ${p.pattern}\n` +
    `T'hi has unit automàticament i t'has marcat com a de confiança. Reporta el que trobis com a "<posició> <valor>", p.ex. "6 GLYPH".\n\n` +
    `Comparteix (o reenvia) el missatge següent al grup de l'esdeveniment o amb qui vulguis resoldre el passcode:`,

  "sharetext.text": (p) => `Uneix-te al relleu de passcode de "${p.name}": obre el bot ${p.bot} i envia:`,
  "sharetext.tapToCopy": () =>
    "Toca la comanda de sobre per copiar-la i després toca el nom del bot per obrir-hi una conversa. Si és la primera vegada que hi entres, toca primer Start; després enganxa-hi la comanda i envia-la.",
  "sharetext.otherLanguages": () => "Ho vols en un altre idioma?\nClica aquí sota.",
  "sharetext.noCurrentEvent": () => "No estàs en cap esdeveniment. Especifica un codi: /sharetext <codi> [idioma].",

  "join.usage": () => "Ús: /join <codi>.",
  "join.confirmSwitch": (p) => `Ja ets a "${p.currentEventName}". Vols canviar a "${p.newEventName}"?`,
  "join.confirmSwitchRevive": (p) =>
    `Ja ets a "${p.currentEventName}". "${p.newEventName}" està tancat sense administrador — si hi canvies, el reobriràs i en seràs l'administrador/a. Vols continuar?`,
  "join.confirmYesButton": () => "Sí, canvia",
  "join.confirmNoButton": () => "Cancel·la",
  "join.switched": (p) => `Has canviat a "${p.name}".`,
  "join.joined": (p) => `T'has unit a "${p.name}". Reporta el que trobis com a "<posició> <valor>", p.ex. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" estava tancat sense administrador — l'has reobert i ara n'ets l'administrador/a. Reporta el que trobis com a "<posició> <valor>", p.ex. "6 GLYPH".`,
  "join.shareHint": () => "Vols ajudar a difondre l'esdeveniment? Executa /sharetext per obtenir un text d'invitació.",
  "join.alreadyInThisEvent": (p) => `Ja ets a "${p.name}".`,
  "join.cancelled": (p) => `Cancel·lat — segueixes a "${p.name}".`,

  "leave.notInEvent": () => "Ara mateix no ets a cap esdeveniment.",
  "leave.left": (p) => `Has sortit de "${p.name}".`,
  "leave.leftPromoted": (p) => `Has sortit de "${p.name}". ${p.successor} n'és ara la persona administradora.`,
  "leave.autoPromoted": (p) =>
    `Ara ets la persona administradora de "${p.name}" — qui ho era abans ha marxat. Envia /help per veure les comandes que ja pots fer servir.`,
  "leave.closedAbandoned": (p) =>
    `Has sortit de "${p.name}". No quedava ningú apte per assumir el rol d'administrador, així que s'ha tancat com a inacabat.`,
  "leave.anotherParticipant": () => "Un altre participant",

  "current.notInEvent": () => "Ara mateix no ets a cap esdeveniment. Fes servir /join <codi> o /newevent per crear-ne un.",
  "current.info": (p) =>
    `Esdeveniment actual:\n` +
    `• Nom: ${p.name}\n` +
    `• Codi per unir-s'hi: ${p.code}\n` +
    `• Patró del passcode: ${p.pattern}\n` +
    `• Nombre de participants: ${p.participantCount}\n` +
    `• Administrador/a actual: ${p.admin}`,
  "current.adminNoUsername": () => "(sense @usuari públic)",
  "current.you": () => " (tu)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} conegudes`,
  "status.supportCount": (p) => `Donat per bo per ${p.count}`,
  "status.supportedBy": (p) => `Donat per bo per ${p.count} — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Hi ha massa possibilitats obertes ara mateix (${p.count}). Demana a qui administra l'esdeveniment que faci /resolve d'algunes posicions.`,
  "status.moreVariants": (p) =>
    `+${p.count} possibilitats més — demana a qui administra l'esdeveniment que faci /resolve d'algunes posicions.`,

  "slotType.letter": () => "una lletra",
  "slotType.digit": () => "un número",
  "slotType.word": () => "una paraula",

  "common.notInEvent": () => "No ets a cap esdeveniment. Fes servir /join <codi> primer.",
  "common.notAdmin": () => "Només qui administra l'esdeveniment pot fer això.",
  "common.userNotFound": () => "No s'ha trobat aquest participant. Fes servir el seu @usuari o el nom que surt a /status.",
  "common.invalidPosition": (p) => `La posició ha de ser un número entre 1 i ${p.max}.`,

  "submit.usage": () =>
    'Envia-ho com a "<posició> <valor>" (o /submit <posició> <valor>) per reportar un valor, ' +
    'o només "<posició>" sense valor per eliminar el teu report en aquella posició.',
  "submit.recorded": (p) => `Registrat: posició ${p.position} = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Actualitzat: la posició ${p.position} ara és "${p.value}" (abans era "${p.previous}").`,
  "submit.selfRemoved": (p) => `Eliminat: el teu valor "${p.value}" per a la posició ${p.position} ja no consta.`,
  "submit.nothingToRemove": (p) => `No havies reportat res a la posició ${p.position}.`,
  "submit.alreadyRecorded": (p) => `Ja estava registrat: posició ${p.position} = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `La posició ${p.position} ja està confirmada com a "${p.value}" per qui administra l'esdeveniment. Igualment queda anotat.`,
  "submit.confirmOtherConflict": (p) =>
    `La posició ${p.position} ja té "${p.existing}" reportat per algú altre. També vols registrar "${p.value}"?`,
  "submit.confirmTypeMismatch": (p) =>
    `La posició ${p.position} espera ${p.expected}, però "${p.value}" no ho sembla. Ho vols registrar igualment?`,
  "submit.confirmYesButton": () => "Sí, registra-ho",
  "submit.confirmNoButton": () => "Descarta",
  "submit.cancelled": () => "Descartat — no s'ha registrat res.",

  "photo.caption": (p) => `Posició ${p.position}`,
  "photo.none": () =>
    "Aquest esdeveniment encara no té fotos dels portals. Qui l'administra les pot afegir enviant-me la imatge on surten totes.",
  "photos.adminOnly": () => "Només qui administra l'esdeveniment pot enviar la imatge amb les fotos dels portals.",
  "photos.notImage": () =>
    "Aquest fitxer no és una imatge. Envia la imatge amb les fotos dels portals com a foto o com a fitxer d'imatge.",
  "photos.tooBig": () => "Aquesta imatge és massa gran: el límit és de 20 MB.",
  "photos.limitReached": () => "Has arribat al límit d'imatges per ara.",
  "photos.processing": () => "Rebuda. Busco les fotos dels portals…",
  "photos.confirm": (p) =>
    `He trobat ${p.count} fotos, una per posició. Comprova que siguin senceres i en l'ordre correcte. Les comparteixo amb tothom?`,
  "photos.mismatch": (p) =>
    `He trobat ${p.count} fotos, però el passcode té ${p.expected} posicions i no puc saber quina és quina. Vols compartir la imatge sencera?`,
  "photos.failed": () => "No he pogut retallar aquesta imatge. Vols compartir-la sencera?",
  "photos.confirmButton": () => "Sí, comparteix-les",
  "photos.wholeButton": () => "Comparteix la imatge sencera",
  "photos.discardButton": () => "Descarta",
  "photos.shared": () =>
    "Fotos compartides. Ara tothom rep la primera que li cal, i la següent després de cada report.",
  "photos.sharedWhole": () => "Imatge compartida amb tothom.",
  "photos.discarded": () => "Descartada: no s'ha compartit res.",
  "photos.alreadySettled": () => "Aquesta imatge ja està gestionada.",
  "join.photoHint": () =>
    "Fotos dels portals: envia /photo 5 per rebre la de la posició 5, o /photo per rebre-les totes. Després de cada report t'enviaré la següent.",
  "newevent.photoHint": () =>
    "Tens la imatge amb totes les fotos dels portals? Reenvia'm el missatge on surt, o envia-me'n l'original com a fitxer si el tens. La retallaré i compartiré les fotos amb tothom.",

  "resolve.usage": () =>
    "Ús: /resolve <posició> <valor>, /resolve <posició> @usuari, /resolve <posició> per llistar els valors reportats, o /resolve tot sol per repassar totes les posicions en discrepància.",
  "resolve.userNoReport": (p) => `Aquest usuari no ha reportat res a la posició ${p.position}.`,
  "resolve.done": (p) => `Posició ${p.position} resolta com a "${p.value}".`,
  "resolve.noCandidates": (p) => `Ningú ha reportat res a la posició ${p.position} encara.`,
  "resolve.candidatesHeader": (p) => `Posició ${p.position} — valors reportats:`,
  "resolve.candidateLine": (p) => `"${p.value}" — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(El número entre parèntesis és quants d'aquests suports són de confiança.)",
  "resolve.candidatesPrompt": () => "Toca un botó a sota per resoldre amb aquell valor.",
  "resolve.allHeader": (p) => `${p.count} posicions encara en discrepància. Següent: posició ${p.position} — valors reportats:`,
  "resolve.allDone": () =>
    "Ara mateix no hi ha cap posició en discrepància. Això no vol dir que estigui verificat: quan hagis provat un passcode a la pantalla de bescanvi del joc, confirma'l amb /verify <passcode> per finalitzar i tancar l'esdeveniment.",

  "unresolve.usage": () => "Ús: /unresolve <posició>.",
  "unresolve.notResolved": (p) => `La posició ${p.position} no està resolta.`,
  "unresolve.done": (p) => `Posició ${p.position} reoberta.`,

  "trust.usage": () => "Ús: /trust <@usuari>.",
  "trust.done": (p) => `${p.name} ara està marcat com a de confiança.`,
  "troll.usage": () => "Ús: /troll <@usuari>.",
  "troll.done": (p) => `Les aportacions de ${p.name} ara queden excloses d'aquest esdeveniment.`,
  "untrust.usage": () => "Ús: /untrust <@usuari>.",
  "untrust.done": (p) => `S'ha tret la marca de confiança de ${p.name}.`,

  "kick.usage": () => "Ús: /kick <@usuari>.",
  "kick.done": (p) => `${p.name} ha estat expulsat de l'esdeveniment.`,
  "kick.notInEvent": (p) => `${p.name} no és participant d'aquest esdeveniment ara mateix.`,

  "promote.usage": () => "Ús: /promote <@usuari>.",
  "promote.cannotSelf": () => "Ja ets qui administra aquest esdeveniment.",
  "promote.notParticipant": (p) => `${p.name} no és participant d'aquest esdeveniment ara mateix.`,
  "promote.done": (p) => `${p.name} ara és qui administra aquest esdeveniment. Tu continues sent-ne participant.`,
  "promote.youAreNow": (p) => `Ara ets qui administra "${p.name}". Envia /help per veure les comandes que ja pots fer servir.`,

  "claim.cannotSelf": () => "Ja ets qui administra aquest esdeveniment.",
  "claim.notEligible": () => "No pots reclamar el rol d'administrador d'aquest esdeveniment.",
  "claim.joinedQueue": () => "T'has afegit a la cua per assumir el càrrec d'administrador si qui l'ocupa ara no respon.",
  "claim.alreadyQueued": () => "Ja estàs esperant la resposta de l'administrador.",
  "claim.adminRecentlyActive": (p) =>
    `Qui administra l'esdeveniment ha estat actiu en els últims ${p.minutes} minuts, així que encara no pots reclamar el càrrec. Torna-ho a provar més tard.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant} vol ocupar el càrrec d'administrador de "${p.name}", ja que fa temps que no ets actiu. Vols mantenir el càrrec o cedir-lo?`,
  "claim.keepButton": () => "Mantenir el càrrec",
  "claim.acceptButton": () => "Cedir el càrrec",
  "claim.opened": (p) =>
    `S'ha avisat l'administrador i té ${p.minutes} minuts per respondre. Si no ho fa, torna a fer /claim passat aquest temps per forçar el relleu.`,
  "claim.kept": (p) => `Has mantingut el càrrec d'administrador de "${p.name}".`,
  "claim.handedOver": (p) => `Has cedit el càrrec d'administrador de "${p.name}".`,
  "claim.handedOverTimeout": (p) =>
    `Com que no has respost a temps, el càrrec d'administrador de "${p.name}" s'ha cedit automàticament.`,
  "claim.becameAdmin": (p) =>
    `Ara ets la persona administradora de "${p.name}" després de reclamar el càrrec per inactivitat. Envia /help per veure les comandes que ja pots fer servir.`,
  "claim.alreadyResolved": () => "Aquesta petició ja s'ha resolt.",

  "verify.usage": () => "Ús: /verify <passcode>. Enganxa el passcode exacte que el joc ha confirmat com a correcte en bescanviar-lo.",
  "verify.matched": () => "Passcode confirmat — totes les posicions s'han resolt en conseqüència. Tancant l'esdeveniment…",
  "verify.stillUnresolved": (p) => `Resol primer aquestes posicions: ${p.positions}.`,
  "verify.finalMessage": (p) => `Passcode final de "${p.name}":`,
  "verify.closed": () => "Esdeveniment tancat. El passcode final s'ha enviat a tots els participants.",
  "verify.noMatch": () =>
    "Aquest passcode no coincideix amb cap combinació dels valors reportats actualment. Comprova el que has enganxat — també pot ser que falti algun candidat per reportar.",
  "verify.ambiguous": () =>
    "Aquest passcode coincideix amb més d'una combinació possible dels valors reportats actualment, així que no es pot saber quina és la correcta automàticament. Resol algunes posicions manualment primer.",
  "verify.overwhelmed": () =>
    "Hi ha massa possibilitats obertes per comprovar-ho ara mateix. Resol algunes posicions manualment primer i torna a provar /verify.",

  "privacy.link": (p) => `Què deso sobre tu, qui ho pot veure i com esborrar-ho: ${p.url}`,
  "delete.confirm": () =>
    "Vols esborrar les teves dades? Et trauré de l'esdeveniment actual i esborraré el compte, el nom d'usuari, l'idioma i l'historial. Si l'administres, algú altre n'assumirà el rol, o es tancarà si ningú no pot.\n\nEls valors que has reportat es queden, sense el teu nom. No es pot desfer.\n\n⚠️ Durant 24 hores no em podràs tornar a fer servir: no podràs tornar a entrar en aquest esdeveniment ni en cap altre, ni rebràs el passcode. Durant aquest temps només conservo el teu identificador de Telegram, per aplicar el bloqueig, i després també l'esborro.",
  "delete.confirmYesButton": () => "Sí, esborra-les",
  "delete.confirmNoButton": () => "Cancel·la",
  "delete.cancelled": () => "Cancel·lat: no s'ha esborrat res.",
  "delete.done": () => "Fet: s'han esborrat les teves dades. Em podràs tornar a fer servir d'aquí a 24 hores, començant de zero.",
  "delete.blocked": (p) => `Vas esborrar les teves dades i ara mateix no em pots fer servir. Podràs tornar d'aquí a ${p.hours} h, començant de zero.`,

  "events.none": () => "Encara no has participat en cap esdeveniment.",
  "events.list": (p) => `Els teus esdeveniments:\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "actiu" : p.reason === "completed" ? "tancat, completat" : p.reason === "abandoned" ? "tancat, abandonat" : "tancat";
    if (p.isCurrent) status += ", actual";
    const suffix = p.isAdmin ? " — n'ets l'administrador/a" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
};

const es: Catalog = {
  "common.genericError": () => "Se ha producido un error. Inténtalo de nuevo.",
  "usage.alert": (p) =>
    `El bot ha gastado el ${p.reads}% de las lecturas gratuitas de hoy de la base de datos y el ${p.writes}% de las escrituras. Al 100% deja de funcionar para todos hasta las 00:00 UTC. Pasar al plan de pago de Cloudflare suele eliminar el límite en pocos minutos.`,
  "common.eventNotFound": () => "No se ha encontrado ningún evento activo con ese código.",
  "common.eventClosed": () => "Ese evento está cerrado.",

  "notice.unofficial": () => "Proyecto de fans no oficial",
  "notice.trademark": () =>
    "Ingress es una marca de Niantic Spatial. Este proyecto no está afiliado a Niantic Spatial ni cuenta con su respaldo.",
  "start.welcome": () =>
    "¡Bienvenido! Este bot ayuda a un grupo de asistentes a un Ingress First Saturday a construir el passcode del evento en tiempo real.\n\n" +
    "Usa /join <código> para unirte a un evento que alguien ya haya creado, o /newevent para crear uno tú mismo. Envía /help para ver todos los comandos.",
  "help.text": () =>
    "Comandos:\n" +
    "/language <código> - establece tu idioma (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <nombre> [| <patrón>] - crea un evento\n" +
    "/sharetext [código] [idioma] - obtén un texto de invitación para compartir (por defecto, tu evento actual)\n" +
    "/join <código> - únete a un evento\n" +
    "/leave - sal del evento actual\n" +
    "/current - muestra el evento actual, quién lo administra y el número de participantes\n" +
    '"<posición> <valor>" o /submit - reporta un valor\n' +
    '"<posición>" sola (sin valor) - elimina tu reporte en esa posición\n' +
    "/status - muestra el passcode actual\n" +
    "/photo [<posición>] - recibe la foto de un portal, o todas\n" +
    "/resolve <posición> [<valor|@usuario>] - resuelve una discrepancia, o lista los valores reportados como botones (administrador)\n" +
    "/resolve - repasa todas las posiciones todavía en discrepancia, una por una (administrador)\n" +
    "/unresolve <posición> - reabre una posición resuelta (administrador)\n" +
    "/trust, /troll, /untrust <@usuario> - modera a un participante (administrador)\n" +
    "/kick <@usuario> - expulsa a un participante (administrador)\n" +
    "/promote <@usuario> - cede el rol de administrador a otro participante (administrador)\n" +
    "/claim - asume el cargo de administrador si el actual lleva tiempo inactivo\n" +
    "/verify <passcode> - confirma un passcode validado en la tienda, resuelve todas las posiciones a partir de él y cierra el evento (administrador)\n" +
    "/events - lista todos los eventos en los que has participado, actuales o pasados\n" +
    "/privacy - qué guarda el bot sobre ti\n" +
    "/delete - borra tus datos",

  "language.usage": () => "Uso: /language <código>. Soportados: en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" no es un idioma soportado. Soportados: en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "Tu idioma ahora es el español.",

  "newevent.usage": (p) =>
    `Uso: /newevent <nombre> o /newevent <nombre> | <patrón>. Patrón por defecto: ${p.defaultPattern}. ` +
    `El "|" separa el nombre del patrón, p. ej.: /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "Ese patrón no es válido: solo puede contener X (letra), 9 (número) y * (palabra).",
  "newevent.confirmLeaveUnresolved": (p) =>
    `Ahora mismo estás en "${p.currentEventName}", que todavía no se ha verificado. Crear un evento nuevo lo dejará atrás. ¿Quieres continuar?`,
  "newevent.confirmYesButton": () => "Sí, créalo",
  "newevent.confirmNoButton": () => "Cancelar",
  "newevent.cancelled": () => "Cancelado — no se ha creado ningún evento.",
  "newevent.expired": () => "Esa solicitud ya no está disponible — vuelve a enviar /newevent si todavía quieres crearlo.",
  "newevent.confirmed": () => "Entendido — creando tu evento nuevo y dejando el anterior.",
  "newevent.created": (p) =>
    `Evento "${p.name}" creado. Código de acceso: ${p.code}\nPatrón: ${p.pattern}\n` +
    `Te has unido automáticamente y te has marcado como de confianza. Reporta lo que encuentres como "<posición> <valor>", p.ej. "6 GLYPH".\n\n` +
    `Comparte (o reenvía) el siguiente mensaje con el grupo del evento, o con quien quieras que ayude a resolver el passcode:`,

  "sharetext.text": (p) => `Únete al relevo de passcode de "${p.name}": abre el bot ${p.bot} y envía:`,
  "sharetext.tapToCopy": () =>
    "Toca el comando de arriba para copiarlo y luego toca el nombre del bot para abrir una conversación con él. Si es la primera vez que entras ahí, toca primero Start; después pega ahí el comando y envíalo.",
  "sharetext.otherLanguages": () => "¿Lo quieres en otro idioma?\nTócalo aquí abajo.",
  "sharetext.noCurrentEvent": () => "No estás en ningún evento. Especifica un código: /sharetext <código> [idioma].",

  "join.usage": () => "Uso: /join <código>.",
  "join.confirmSwitch": (p) => `Ya estás en "${p.currentEventName}". ¿Quieres cambiar a "${p.newEventName}"?`,
  "join.confirmSwitchRevive": (p) =>
    `Ya estás en "${p.currentEventName}". "${p.newEventName}" está cerrado sin administrador — si cambias, lo reabrirás y serás su administrador/a. ¿Quieres continuar?`,
  "join.confirmYesButton": () => "Sí, cambiar",
  "join.confirmNoButton": () => "Cancelar",
  "join.switched": (p) => `Has cambiado a "${p.name}".`,
  "join.joined": (p) => `Te has unido a "${p.name}". Reporta lo que encuentres como "<posición> <valor>", p.ej. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" estaba cerrado sin administrador — lo has reabierto y ahora eres su administrador/a. Reporta lo que encuentres como "<posición> <valor>", p.ej. "6 GLYPH".`,
  "join.shareHint": () => "¿Quieres ayudar a difundir el evento? Ejecuta /sharetext para obtener un texto de invitación.",
  "join.alreadyInThisEvent": (p) => `Ya estás en "${p.name}".`,
  "join.cancelled": (p) => `Cancelado — sigues en "${p.name}".`,

  "leave.notInEvent": () => "Ahora mismo no estás en ningún evento.",
  "leave.left": (p) => `Has salido de "${p.name}".`,
  "leave.leftPromoted": (p) => `Has salido de "${p.name}". ${p.successor} ahora es quien lo administra.`,
  "leave.autoPromoted": (p) =>
    `Ahora eres quien administra "${p.name}" — quien lo era antes se ha marchado. Envía /help para ver los comandos que ya puedes usar.`,
  "leave.closedAbandoned": (p) =>
    `Has salido de "${p.name}". No quedaba nadie apto para asumir el rol de administrador, así que se ha cerrado como inacabado.`,
  "leave.anotherParticipant": () => "Otro participante",

  "current.notInEvent": () => "Ahora mismo no estás en ningún evento. Usa /join <código> o /newevent para crear uno.",
  "current.info": (p) =>
    `Evento actual:\n` +
    `• Nombre: ${p.name}\n` +
    `• Código para unirse: ${p.code}\n` +
    `• Patrón del passcode: ${p.pattern}\n` +
    `• Número de participantes: ${p.participantCount}\n` +
    `• Administrador/a actual: ${p.admin}`,
  "current.adminNoUsername": () => "(sin @usuario público)",
  "current.you": () => " (tú)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} conocidas`,
  "status.supportCount": (p) => `Respaldado por ${p.count}`,
  "status.supportedBy": (p) => `Respaldado por ${p.count} — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Hay demasiadas posibilidades abiertas ahora mismo (${p.count}). Pide a quien administra el evento que haga /resolve de algunas posiciones.`,
  "status.moreVariants": (p) =>
    `+${p.count} posibilidades más — pide a quien administra el evento que haga /resolve de algunas posiciones.`,

  "slotType.letter": () => "una letra",
  "slotType.digit": () => "un número",
  "slotType.word": () => "una palabra",

  "common.notInEvent": () => "No estás en ningún evento. Usa /join <código> primero.",
  "common.notAdmin": () => "Solo quien administra el evento puede hacer esto.",
  "common.userNotFound": () => "No se ha encontrado a ese participante. Usa su @usuario o el nombre que aparece en /status.",
  "common.invalidPosition": (p) => `La posición debe ser un número entre 1 y ${p.max}.`,

  "submit.usage": () =>
    'Envíalo como "<posición> <valor>" (o /submit <posición> <valor>) para reportar un valor, ' +
    'o solo "<posición>" sin valor para eliminar tu reporte en esa posición.',
  "submit.recorded": (p) => `Registrado: posición ${p.position} = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Actualizado: la posición ${p.position} ahora es "${p.value}" (antes era "${p.previous}").`,
  "submit.selfRemoved": (p) => `Eliminado: tu valor "${p.value}" para la posición ${p.position} ya no consta.`,
  "submit.nothingToRemove": (p) => `No habías reportado nada en la posición ${p.position}.`,
  "submit.alreadyRecorded": (p) => `Ya estaba registrado: posición ${p.position} = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `La posición ${p.position} ya está confirmada como "${p.value}" por quien administra el evento. Igualmente queda anotado.`,
  "submit.confirmOtherConflict": (p) =>
    `La posición ${p.position} ya tiene "${p.existing}" reportado por otra persona. ¿También quieres registrar "${p.value}"?`,
  "submit.confirmTypeMismatch": (p) =>
    `La posición ${p.position} espera ${p.expected}, pero "${p.value}" no lo parece. ¿Lo registras igualmente?`,
  "submit.confirmYesButton": () => "Sí, regístralo",
  "submit.confirmNoButton": () => "Descartar",
  "submit.cancelled": () => "Descartado — no se ha registrado nada.",

  "photo.caption": (p) => `Posición ${p.position}`,
  "photo.none": () =>
    "Este evento aún no tiene fotos de los portales. Quien lo administra puede añadirlas enviándome la imagen en la que salen todas.",
  "photos.adminOnly": () => "Solo quien administra el evento puede enviar la imagen con las fotos de los portales.",
  "photos.notImage": () =>
    "Ese archivo no es una imagen. Envía la imagen con las fotos de los portales como foto o como archivo de imagen.",
  "photos.tooBig": () => "Esa imagen es demasiado grande: el límite es de 20 MB.",
  "photos.limitReached": () => "Has llegado al límite de imágenes por ahora.",
  "photos.processing": () => "Recibida. Busco las fotos de los portales…",
  "photos.confirm": (p) =>
    `He encontrado ${p.count} fotos, una por posición. Comprueba que estén completas y en el orden correcto. ¿Las comparto con todos?`,
  "photos.mismatch": (p) =>
    `He encontrado ${p.count} fotos, pero el passcode tiene ${p.expected} posiciones y no puedo saber cuál es cuál. ¿Quieres compartir la imagen entera?`,
  "photos.failed": () => "No he podido recortar esa imagen. ¿Quieres compartirla entera?",
  "photos.confirmButton": () => "Sí, compártelas",
  "photos.wholeButton": () => "Compartir la imagen entera",
  "photos.discardButton": () => "Descartar",
  "photos.shared": () =>
    "Fotos compartidas. Ahora todos reciben la primera que necesitan, y la siguiente después de cada reporte.",
  "photos.sharedWhole": () => "Imagen compartida con todos.",
  "photos.discarded": () => "Descartada: no se ha compartido nada.",
  "photos.alreadySettled": () => "Esa imagen ya está gestionada.",
  "join.photoHint": () =>
    "Fotos de los portales: envía /photo 5 para recibir la de la posición 5, o /photo para recibirlas todas. Después de cada reporte te enviaré la siguiente.",
  "newevent.photoHint": () =>
    "¿Tienes la imagen con todas las fotos de los portales? Reenvíame el mensaje donde aparece, o envíame el original como archivo si lo tienes. La recortaré y compartiré las fotos con todos.",

  "resolve.usage": () =>
    "Uso: /resolve <posición> <valor>, /resolve <posición> @usuario, /resolve <posición> para listar los valores reportados, o /resolve solo para repasar todas las posiciones en discrepancia.",
  "resolve.userNoReport": (p) => `Ese usuario no ha reportado nada en la posición ${p.position}.`,
  "resolve.done": (p) => `Posición ${p.position} resuelta como "${p.value}".`,
  "resolve.noCandidates": (p) => `Nadie ha reportado nada en la posición ${p.position} todavía.`,
  "resolve.candidatesHeader": (p) => `Posición ${p.position} — valores reportados:`,
  "resolve.candidateLine": (p) => `"${p.value}" — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(El número entre paréntesis es cuántos de esos apoyos son de confianza.)",
  "resolve.candidatesPrompt": () => "Toca un botón debajo para resolver con ese valor.",
  "resolve.allHeader": (p) => `${p.count} posiciones todavía en discrepancia. Siguiente: posición ${p.position} — valores reportados:`,
  "resolve.allDone": () =>
    "Ahora mismo no hay ninguna posición en discrepancia. Eso no significa que esté verificado: cuando hayas probado un passcode en la pantalla de canje del juego, confírmalo con /verify <passcode> para finalizar y cerrar el evento.",

  "unresolve.usage": () => "Uso: /unresolve <posición>.",
  "unresolve.notResolved": (p) => `La posición ${p.position} no está resuelta.`,
  "unresolve.done": (p) => `Posición ${p.position} reabierta.`,

  "trust.usage": () => "Uso: /trust <@usuario>.",
  "trust.done": (p) => `${p.name} ahora está marcado como de confianza.`,
  "troll.usage": () => "Uso: /troll <@usuario>.",
  "troll.done": (p) => `Las aportaciones de ${p.name} ahora quedan excluidas de este evento.`,
  "untrust.usage": () => "Uso: /untrust <@usuario>.",
  "untrust.done": (p) => `Se ha quitado la marca de confianza de ${p.name}.`,

  "kick.usage": () => "Uso: /kick <@usuario>.",
  "kick.done": (p) => `${p.name} ha sido expulsado del evento.`,
  "kick.notInEvent": (p) => `${p.name} no es participante de este evento ahora mismo.`,

  "promote.usage": () => "Uso: /promote <@usuario>.",
  "promote.cannotSelf": () => "Ya eres quien administra este evento.",
  "promote.notParticipant": (p) => `${p.name} no es participante de este evento ahora mismo.`,
  "promote.done": (p) => `${p.name} ahora es quien administra este evento. Tú sigues siendo participante.`,
  "promote.youAreNow": (p) => `Ahora eres quien administra "${p.name}". Envía /help para ver los comandos que ya puedes usar.`,

  "claim.cannotSelf": () => "Ya eres quien administra este evento.",
  "claim.notEligible": () => "No puedes reclamar el rol de administrador de este evento.",
  "claim.joinedQueue": () => "Te has añadido a la cola para asumir el cargo de administrador si quien lo ocupa ahora no responde.",
  "claim.alreadyQueued": () => "Ya estás esperando la respuesta del administrador.",
  "claim.adminRecentlyActive": (p) =>
    `Quien administra el evento ha estado activo en los últimos ${p.minutes} minutos, así que todavía no puedes reclamar el cargo. Inténtalo de nuevo más tarde.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant} quiere ocupar el cargo de administrador de "${p.name}", ya que hace tiempo que no estás activo. ¿Quieres mantener el cargo o cederlo?`,
  "claim.keepButton": () => "Mantener el cargo",
  "claim.acceptButton": () => "Ceder el cargo",
  "claim.opened": (p) =>
    `Se ha avisado al administrador y tiene ${p.minutes} minutos para responder. Si no lo hace, vuelve a ejecutar /claim pasado ese tiempo para forzar el relevo.`,
  "claim.kept": (p) => `Has mantenido el cargo de administrador de "${p.name}".`,
  "claim.handedOver": (p) => `Has cedido el cargo de administrador de "${p.name}".`,
  "claim.handedOverTimeout": (p) =>
    `Como no has respondido a tiempo, el cargo de administrador de "${p.name}" se ha cedido automáticamente.`,
  "claim.becameAdmin": (p) =>
    `Ahora eres quien administra "${p.name}" tras reclamar el cargo por inactividad. Envía /help para ver los comandos que ya puedes usar.`,
  "claim.alreadyResolved": () => "Esta petición ya se ha resuelto.",

  "verify.usage": () => "Uso: /verify <passcode>. Pega el passcode exacto que el juego ha confirmado como correcto al canjearlo.",
  "verify.matched": () => "Passcode confirmado — todas las posiciones se han resuelto en consecuencia. Cerrando el evento…",
  "verify.stillUnresolved": (p) => `Resuelve antes estas posiciones: ${p.positions}.`,
  "verify.finalMessage": (p) => `Passcode final de "${p.name}":`,
  "verify.closed": () => "Evento cerrado. El passcode final se ha enviado a todos los participantes.",
  "verify.noMatch": () =>
    "Ese passcode no coincide con ninguna combinación de los valores reportados actualmente. Comprueba lo que has pegado — también puede ser que falte algún candidato por reportar.",
  "verify.ambiguous": () =>
    "Ese passcode coincide con más de una combinación posible de los valores reportados actualmente, así que no se puede saber cuál es la correcta automáticamente. Resuelve antes algunas posiciones manualmente.",
  "verify.overwhelmed": () =>
    "Hay demasiadas posibilidades abiertas para comprobarlo ahora mismo. Resuelve antes algunas posiciones manualmente y vuelve a intentar /verify.",

  "privacy.link": (p) => `Qué guardo sobre ti, quién puede verlo y cómo borrarlo: ${p.url}`,
  "delete.confirm": () =>
    "¿Quieres borrar tus datos? Te sacaré del evento actual y borraré la cuenta, el nombre de usuario, el idioma y el historial. Si lo administras, otra persona asumirá el rol, o se cerrará si nadie puede.\n\nLos valores que has reportado se quedan, sin tu nombre. No se puede deshacer.\n\n⚠️ Durante 24 horas no podrás volver a usarme: no podrás volver a entrar en este evento ni en ningún otro, ni recibirás el passcode. Durante ese tiempo solo conservo tu identificador de Telegram, para aplicar el bloqueo, y después también lo borro.",
  "delete.confirmYesButton": () => "Sí, bórralos",
  "delete.confirmNoButton": () => "Cancelar",
  "delete.cancelled": () => "Cancelado: no se ha borrado nada.",
  "delete.done": () => "Hecho: tus datos se han borrado. Podrás volver a usarme dentro de 24 horas, empezando de cero.",
  "delete.blocked": (p) => `Borraste tus datos y ahora mismo no puedes usarme. Podrás volver dentro de ${p.hours} h, empezando de cero.`,

  "events.none": () => "Todavía no has participado en ningún evento.",
  "events.list": (p) => `Tus eventos:\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "activo" : p.reason === "completed" ? "cerrado, completado" : p.reason === "abandoned" ? "cerrado, abandonado" : "cerrado";
    if (p.isCurrent) status += ", actual";
    const suffix = p.isAdmin ? " — eres el/la administrador/a" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
};

const fr: Catalog = {
  "common.genericError": () => "Une erreur s'est produite. Réessayez.",
  "usage.alert": (p) =>
    `Le bot a utilisé ${p.reads} % des lectures gratuites du jour de la base de données et ${p.writes} % des écritures. À 100 %, il cesse de fonctionner pour tout le monde jusqu'à 00:00 UTC. Passer au forfait payant de Cloudflare lève généralement la limite en quelques minutes.`,
  "common.eventNotFound": () => "Aucun événement actif trouvé avec ce code.",
  "common.eventClosed": () => "Cet événement est clôturé.",

  "notice.unofficial": () => "Projet de fans non officiel",
  "notice.trademark": () =>
    "Ingress est une marque de Niantic Spatial. Ce projet n'est ni affilié à Niantic Spatial ni approuvé par Niantic Spatial.",
  "start.welcome": () =>
    "Bienvenue ! Ce bot aide un groupe de participants à un Ingress First Saturday à construire le passcode de l'événement en temps réel.\n\n" +
    "Utilisez /join <code> pour rejoindre un événement déjà créé, ou /newevent pour en créer un vous-même. Envoyez /help pour voir toutes les commandes.",
  "help.text": () =>
    "Commandes :\n" +
    "/language <code> - définit votre langue (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <nom> [| <modèle>] - crée un événement\n" +
    "/sharetext [code] [langue] - obtient un texte d'invitation à partager (par défaut, votre événement actuel)\n" +
    "/join <code> - rejoindre un événement\n" +
    "/leave - quitter l'événement actuel\n" +
    "/current - affiche l'événement actuel, son administrateur et le nombre de participants\n" +
    '"<position> <valeur>" ou /submit - signaler une valeur\n' +
    '"<position>" seule (sans valeur) - supprime votre signalement à cette position\n' +
    "/status - affiche le passcode actuel\n" +
    "/photo [<position>] - reçoit la photo d'un portail, ou toutes\n" +
    "/resolve <position> [<valeur|@utilisateur>] - règle un désaccord, ou liste les valeurs signalées sous forme de boutons (administrateur)\n" +
    "/resolve - parcourt toutes les positions encore en désaccord, une par une (administrateur)\n" +
    "/unresolve <position> - rouvre une position résolue (administrateur)\n" +
    "/trust, /troll, /untrust <@utilisateur> - modère un participant (administrateur)\n" +
    "/kick <@utilisateur> - exclut un participant (administrateur)\n" +
    "/promote <@utilisateur> - transfère le rôle d'administrateur à un autre participant (administrateur)\n" +
    "/claim - reprend le rôle d'administrateur si l'actuel est inactif depuis un moment\n" +
    "/verify <passcode> - confirme un passcode validé en boutique, résout toutes les positions à partir de lui et clôture l'événement (administrateur)\n" +
    "/events - liste tous les événements auxquels vous avez participé, actuels ou passés\n" +
    "/privacy - ce que le bot conserve à votre sujet\n" +
    "/delete - supprimer vos données",

  "language.usage": () => "Utilisation : /language <code>. Langues gérées : en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" n'est pas une langue gérée. Langues gérées : en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "Votre langue est maintenant le français.",

  "newevent.usage": (p) =>
    `Utilisation : /newevent <nom> ou /newevent <nom> | <modèle>. Modèle par défaut : ${p.defaultPattern}. ` +
    `Le « | » sépare le nom du modèle, ex. : /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "Ce modèle n'est pas valide : il ne peut contenir que X (lettre), 9 (chiffre) et * (mot).",
  "newevent.confirmLeaveUnresolved": (p) =>
    `Vous êtes actuellement dans "${p.currentEventName}", qui n'a pas encore été vérifié. Créer un nouvel événement le quittera. Continuer ?`,
  "newevent.confirmYesButton": () => "Oui, le créer",
  "newevent.confirmNoButton": () => "Annuler",
  "newevent.cancelled": () => "Annulé — aucun événement n'a été créé.",
  "newevent.expired": () => "Cette demande n'est plus disponible — renvoyez /newevent si vous voulez toujours le créer.",
  "newevent.confirmed": () => "Compris — création de votre nouvel événement, en quittant le précédent.",
  "newevent.created": (p) =>
    `Événement "${p.name}" créé. Code d'accès : ${p.code}\nModèle : ${p.pattern}\n` +
    `Vous avez été inscrit automatiquement et marqué comme fiable. Signalez ce que vous trouvez sous la forme "<position> <valeur>", ex. "6 GLYPH".\n\n` +
    `Partagez (ou transférez) le message ci-dessous avec le groupe de l'événement, ou avec qui vous voulez pour aider à résoudre le passcode :`,

  "sharetext.text": (p) => `Rejoignez le relais de passcode de "${p.name}" : ouvrez le bot ${p.bot} et envoyez :`,
  "sharetext.tapToCopy": () =>
    "Touchez la commande ci-dessus pour la copier, puis touchez le nom du bot pour ouvrir une conversation avec lui. Si c'est la première fois que vous y entrez, touchez d'abord Start ; puis collez-y la commande et envoyez-la.",
  "sharetext.otherLanguages": () => "Vous le voulez dans une autre langue ?\nAppuyez ci-dessous.",
  "sharetext.noCurrentEvent": () =>
    "Vous n'êtes dans aucun événement. Indiquez un code : /sharetext <code> [langue].",

  "join.usage": () => "Utilisation : /join <code>.",
  "join.confirmSwitch": (p) => `Vous êtes déjà dans "${p.currentEventName}". Passer à "${p.newEventName}" ?`,
  "join.confirmSwitchRevive": (p) =>
    `Vous êtes déjà dans "${p.currentEventName}". "${p.newEventName}" est clôturé sans administrateur — si vous changez, vous le rouvrirez et en deviendrez l'administrateur. Continuer ?`,
  "join.confirmYesButton": () => "Oui, changer",
  "join.confirmNoButton": () => "Annuler",
  "join.switched": (p) => `Vous êtes passé à "${p.name}".`,
  "join.joined": (p) => `Vous avez rejoint "${p.name}". Signalez ce que vous trouvez sous la forme "<position> <valeur>", ex. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" était clôturé sans administrateur — vous l'avez rouvert et en êtes désormais l'administrateur. Signalez ce que vous trouvez sous la forme "<position> <valeur>", ex. "6 GLYPH".`,
  "join.shareHint": () =>
    "Vous voulez aider à faire connaître l'événement ? Lancez /sharetext pour obtenir un texte d'invitation.",
  "join.alreadyInThisEvent": (p) => `Vous êtes déjà dans "${p.name}".`,
  "join.cancelled": (p) => `Annulé — vous êtes toujours dans "${p.name}".`,

  "leave.notInEvent": () => "Vous n'êtes actuellement dans aucun événement.",
  "leave.left": (p) => `Vous avez quitté "${p.name}".`,
  "leave.leftPromoted": (p) => `Vous avez quitté "${p.name}". ${p.successor} en est désormais l'administrateur.`,
  "leave.autoPromoted": (p) =>
    `Vous êtes désormais l'administrateur de "${p.name}" — son précédent administrateur est parti. Envoyez /help pour voir les commandes que vous pouvez maintenant utiliser.`,
  "leave.closedAbandoned": (p) =>
    `Vous avez quitté "${p.name}". Personne d'éligible ne restait pour reprendre le rôle d'administrateur, donc il a été clôturé comme inachevé.`,
  "leave.anotherParticipant": () => "Un autre participant",

  "current.notInEvent": () => "Vous n'êtes actuellement dans aucun événement. Utilisez /join <code> ou /newevent pour en créer un.",
  "current.info": (p) =>
    `Événement actuel :\n` +
    `• Nom : ${p.name}\n` +
    `• Code pour rejoindre : ${p.code}\n` +
    `• Modèle du passcode : ${p.pattern}\n` +
    `• Nombre de participants : ${p.participantCount}\n` +
    `• Administrateur/trice actuel(le) : ${p.admin}`,
  "current.adminNoUsername": () => "(pas de @nom d'utilisateur public)",
  "current.you": () => " (vous)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} connues`,
  "status.supportCount": (p) => `Confirmé par ${p.count}`,
  "status.supportedBy": (p) => `Confirmé par ${p.count} — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Il y a trop de possibilités ouvertes en ce moment (${p.count}). Demandez à la personne qui administre l'événement de faire /resolve sur certaines positions.`,
  "status.moreVariants": (p) =>
    `+${p.count} possibilités supplémentaires — demandez à la personne qui administre l'événement de faire /resolve sur certaines positions.`,

  "slotType.letter": () => "une lettre",
  "slotType.digit": () => "un chiffre",
  "slotType.word": () => "un mot",

  "common.notInEvent": () => "Vous n'êtes dans aucun événement. Utilisez d'abord /join <code>.",
  "common.notAdmin": () => "Seule la personne qui administre l'événement peut faire cela.",
  "common.userNotFound": () =>
    "Ce participant est introuvable. Utilisez son @utilisateur ou le nom affiché dans /status.",
  "common.invalidPosition": (p) => `La position doit être un nombre entre 1 et ${p.max}.`,

  "submit.usage": () =>
    'Envoyez-la sous la forme "<position> <valeur>" (ou /submit <position> <valeur>) pour signaler une valeur, ' +
    'ou juste "<position>" sans valeur pour supprimer votre signalement à cette position.',
  "submit.recorded": (p) => `Enregistré : position ${p.position} = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Mis à jour : la position ${p.position} est maintenant "${p.value}" (c'était "${p.previous}").`,
  "submit.selfRemoved": (p) => `Supprimé : votre valeur "${p.value}" pour la position ${p.position} n'est plus signalée.`,
  "submit.nothingToRemove": (p) => `Vous n'aviez rien signalé à la position ${p.position}.`,
  "submit.alreadyRecorded": (p) => `Déjà enregistré : position ${p.position} = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `La position ${p.position} est déjà confirmée comme "${p.value}" par la personne qui administre l'événement. C'est noté quand même.`,
  "submit.confirmOtherConflict": (p) =>
    `La position ${p.position} a déjà "${p.existing}" signalé par quelqu'un d'autre. Enregistrer aussi "${p.value}" ?`,
  "submit.confirmTypeMismatch": (p) =>
    `La position ${p.position} attend ${p.expected}, mais "${p.value}" n'y ressemble pas. L'enregistrer quand même ?`,
  "submit.confirmYesButton": () => "Oui, enregistrer",
  "submit.confirmNoButton": () => "Ignorer",
  "submit.cancelled": () => "Ignoré — rien n'a été enregistré.",

  "photo.caption": (p) => `Position ${p.position}`,
  "photo.none": () =>
    "Cet événement n'a pas encore de photos des portails. Son administrateur peut les ajouter en m'envoyant l'image qui les montre toutes.",
  "photos.adminOnly": () => "Seul l'administrateur de l'événement peut envoyer l'image avec les photos des portails.",
  "photos.notImage": () =>
    "Ce fichier n'est pas une image. Envoyez l'image avec les photos des portails comme photo ou comme fichier image.",
  "photos.tooBig": () => "Cette image est trop lourde : la limite est de 20 Mo.",
  "photos.limitReached": () => "Vous avez atteint la limite d'images pour le moment.",
  "photos.processing": () => "Bien reçue. Je cherche les photos des portails…",
  "photos.confirm": (p) =>
    `J'ai trouvé ${p.count} photos, une par position. Vérifiez qu'elles sont entières et dans le bon ordre. Les partager avec tout le monde ?`,
  "photos.mismatch": (p) =>
    `J'ai trouvé ${p.count} photos, mais le passcode a ${p.expected} positions : impossible de savoir laquelle est laquelle. Partager plutôt l'image entière ?`,
  "photos.failed": () => "Je n'ai pas pu découper cette image. La partager entière ?",
  "photos.confirmButton": () => "Oui, les partager",
  "photos.wholeButton": () => "Partager l'image entière",
  "photos.discardButton": () => "Abandonner",
  "photos.shared": () =>
    "Photos partagées. Chacun reçoit maintenant la première dont il a besoin, puis la suivante après chaque signalement.",
  "photos.sharedWhole": () => "Image partagée avec tout le monde.",
  "photos.discarded": () => "Abandonnée : rien n'a été partagé.",
  "photos.alreadySettled": () => "Cette image a déjà été traitée.",
  "join.photoHint": () =>
    "Photos des portails : envoyez /photo 5 pour recevoir celle de la position 5, ou /photo pour les recevoir toutes. Après chaque signalement, je vous enverrai la suivante.",
  "newevent.photoHint": () =>
    "Vous avez l'image avec toutes les photos des portails ? Transférez-moi le message qui la contient, ou envoyez-moi l'original comme fichier si vous l'avez. Je la découperai et je partagerai les photos avec tout le monde.",

  "resolve.usage": () =>
    "Utilisation : /resolve <position> <valeur>, /resolve <position> @utilisateur, /resolve <position> pour lister les valeurs signalées, ou /resolve seul pour parcourir toutes les positions en désaccord.",
  "resolve.userNoReport": (p) => `Cet utilisateur n'a rien signalé à la position ${p.position}.`,
  "resolve.done": (p) => `Position ${p.position} résolue à "${p.value}".`,
  "resolve.noCandidates": (p) => `Personne n'a encore rien signalé à la position ${p.position}.`,
  "resolve.candidatesHeader": (p) => `Position ${p.position} — valeurs signalées :`,
  "resolve.candidateLine": (p) => `« ${p.value} » — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(Le nombre entre parenthèses indique combien de ces soutiens sont de confiance.)",
  "resolve.candidatesPrompt": () => "Touchez un bouton ci-dessous pour résoudre avec cette valeur.",
  "resolve.allHeader": (p) => `${p.count} positions encore en désaccord. Suivante : position ${p.position} — valeurs signalées :`,
  "resolve.allDone": () =>
    "Aucune position n'est actuellement en désaccord. Cela ne veut pas dire que c'est vérifié : une fois que vous avez testé un passcode sur l'écran d'échange du jeu, confirmez-le avec /verify <passcode> pour finaliser et clôturer l'événement.",

  "unresolve.usage": () => "Utilisation : /unresolve <position>.",
  "unresolve.notResolved": (p) => `La position ${p.position} n'est pas résolue.`,
  "unresolve.done": (p) => `Position ${p.position} rouverte.`,

  "trust.usage": () => "Utilisation : /trust <@utilisateur>.",
  "trust.done": (p) => `${p.name} est maintenant marqué comme fiable.`,
  "troll.usage": () => "Utilisation : /troll <@utilisateur>.",
  "troll.done": (p) => `Les signalements de ${p.name} sont désormais exclus de cet événement.`,
  "untrust.usage": () => "Utilisation : /untrust <@utilisateur>.",
  "untrust.done": (p) => `Le marquage de fiabilité de ${p.name} a été retiré.`,

  "kick.usage": () => "Utilisation : /kick <@utilisateur>.",
  "kick.done": (p) => `${p.name} a été exclu de l'événement.`,
  "kick.notInEvent": (p) => `${p.name} ne participe pas actuellement à cet événement.`,

  "promote.usage": () => "Utilisation : /promote <@utilisateur>.",
  "promote.cannotSelf": () => "Vous êtes déjà la personne qui administre cet événement.",
  "promote.notParticipant": (p) => `${p.name} ne participe pas actuellement à cet événement.`,
  "promote.done": (p) => `${p.name} est désormais la personne qui administre cet événement. Vous restez participant.`,
  "promote.youAreNow": (p) =>
    `Vous êtes désormais la personne qui administre "${p.name}". Envoyez /help pour voir les commandes que vous pouvez maintenant utiliser.`,

  "claim.cannotSelf": () => "Vous êtes déjà la personne qui administre cet événement.",
  "claim.notEligible": () => "Vous n'êtes pas éligible pour réclamer le rôle d'administrateur de cet événement.",
  "claim.joinedQueue": () => "Vous avez rejoint la file pour reprendre le rôle d'administrateur si la personne actuelle ne répond pas.",
  "claim.alreadyQueued": () => "Vous attendez déjà la réponse de l'administrateur.",
  "claim.adminRecentlyActive": (p) =>
    `L'administrateur a été actif au cours des ${p.minutes} dernières minutes, vous ne pouvez donc pas encore réclamer le rôle. Réessayez plus tard.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant} souhaite reprendre le rôle d'administrateur de "${p.name}", car vous n'avez pas été actif depuis un moment. Voulez-vous garder le rôle ou le céder ?`,
  "claim.keepButton": () => "Garder le rôle",
  "claim.acceptButton": () => "Céder le rôle",
  "claim.opened": (p) =>
    `L'administrateur a été prévenu et a ${p.minutes} minutes pour répondre. S'il ne le fait pas, relancez /claim après ce délai pour forcer la passation.`,
  "claim.kept": (p) => `Vous avez gardé le rôle d'administrateur de "${p.name}".`,
  "claim.handedOver": (p) => `Vous avez cédé le rôle d'administrateur de "${p.name}".`,
  "claim.handedOverTimeout": (p) =>
    `Comme vous n'avez pas répondu à temps, le rôle d'administrateur de "${p.name}" a été cédé automatiquement.`,
  "claim.becameAdmin": (p) =>
    `Vous êtes désormais l'administrateur de "${p.name}" après avoir réclamé le rôle pour inactivité. Envoyez /help pour voir les commandes que vous pouvez maintenant utiliser.`,
  "claim.alreadyResolved": () => "Cette demande a déjà été résolue.",

  "verify.usage": () => "Utilisation : /verify <passcode>. Collez le passcode exact confirmé comme correct par le jeu lors de l'échange.",
  "verify.matched": () => "Passcode confirmé — toutes les positions ont été résolues en conséquence. Clôture de l'événement…",
  "verify.stillUnresolved": (p) => `Résolvez d'abord ces positions : ${p.positions}.`,
  "verify.finalMessage": (p) => `Passcode final de "${p.name}" :`,
  "verify.closed": () => "Événement clôturé. Le passcode final a été envoyé à tous les participants.",
  "verify.noMatch": () =>
    "Ce passcode ne correspond à aucune combinaison des valeurs actuellement signalées. Vérifiez ce que vous avez collé — il se peut aussi qu'il manque un candidat signalé.",
  "verify.ambiguous": () =>
    "Ce passcode correspond à plusieurs combinaisons possibles des valeurs actuellement signalées, impossible de savoir automatiquement laquelle est la bonne. Résolvez d'abord certaines positions manuellement.",
  "verify.overwhelmed": () =>
    "Il y a trop de possibilités ouvertes pour vérifier cela maintenant. Résolvez d'abord certaines positions manuellement, puis réessayez /verify.",

  "privacy.link": (p) => `Ce que je conserve à votre sujet, qui peut le voir et comment le supprimer : ${p.url}`,
  "delete.confirm": () =>
    "Supprimer vos données ? Je vous retirerai de l'événement actuel et supprimerai votre compte, votre nom d'utilisateur, votre langue et votre historique. Si vous l'administrez, quelqu'un d'autre prendra le relais, ou il sera fermé si personne ne le peut.\n\nLes valeurs que vous avez signalées restent, sans votre nom. C'est irréversible.\n\n⚠️ Vous ne pourrez plus m'utiliser pendant 24 heures : vous ne pourrez rejoindre ni cet événement ni un autre, et vous ne recevrez pas le passcode. Pendant ce temps, je conserve uniquement votre identifiant Telegram, pour appliquer le blocage, puis je le supprime aussi.",
  "delete.confirmYesButton": () => "Oui, les supprimer",
  "delete.confirmNoButton": () => "Annuler",
  "delete.cancelled": () => "Annulé : rien n'a été supprimé.",
  "delete.done": () => "C'est fait : vos données ont été supprimées. Vous pourrez m'utiliser à nouveau dans 24 heures, en repartant de zéro.",
  "delete.blocked": (p) => `Vous avez supprimé vos données et ne pouvez pas m'utiliser pour le moment. Vous pourrez revenir dans ${p.hours} h, en repartant de zéro.`,

  "events.none": () => "Vous n'avez encore participé à aucun événement.",
  "events.list": (p) => `Vos événements :\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "actif" : p.reason === "completed" ? "clos, terminé" : p.reason === "abandoned" ? "clos, abandonné" : "clos";
    if (p.isCurrent) status += ", actuel";
    const suffix = p.isAdmin ? " — vous en êtes l'administrateur/trice" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
};

const gl: Catalog = {
  "common.genericError": () => "Produciuse un erro. Téntao de novo.",
  "usage.alert": (p) =>
    `O bot gastou o ${p.reads}% das lecturas gratuítas de hoxe da base de datos e o ${p.writes}% das escrituras. Ao 100% deixa de funcionar para todos ata as 00:00 UTC. Pasar ao plan de pago de Cloudflare adoita eliminar o límite en poucos minutos.`,
  "common.eventNotFound": () => "Non se atopou ningún evento activo con ese código.",
  "common.eventClosed": () => "Ese evento está pechado.",

  "notice.unofficial": () => "Proxecto de fans non oficial",
  "notice.trademark": () =>
    "Ingress é unha marca de Niantic Spatial. Este proxecto non está afiliado a Niantic Spatial nin conta co seu respaldo.",
  "start.welcome": () =>
    "Benvido! Este bot axuda a un grupo de asistentes a un Ingress First Saturday a construír o passcode do evento en tempo real.\n\n" +
    "Usa /join <código> para unirte a un evento que alguén xa creou, ou /newevent para crear un ti mesmo. Envía /help para ver todos os comandos.",
  "help.text": () =>
    "Comandos:\n" +
    "/language <código> - establece o teu idioma (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <nome> [| <patrón>] - crea un evento\n" +
    "/sharetext [código] [idioma] - obtén un texto de convite para compartir (por defecto, o teu evento actual)\n" +
    "/join <código> - únete a un evento\n" +
    "/leave - abandona o evento actual\n" +
    "/current - mostra o evento actual, quen o administra e o número de participantes\n" +
    '"<posición> <valor>" ou /submit - reporta un valor\n' +
    '"<posición>" soa (sen valor) - elimina o teu reporte nesa posición\n' +
    "/status - mostra o passcode actual\n" +
    "/photo [<posición>] - recibe a foto dun portal, ou todas\n" +
    "/resolve <posición> [<valor|@usuario>] - resolve unha discrepancia, ou lista os valores reportados como botóns (administrador)\n" +
    "/resolve - repasa todas as posicións aínda en discrepancia, unha por unha (administrador)\n" +
    "/unresolve <posición> - reabre unha posición resolta (administrador)\n" +
    "/trust, /troll, /untrust <@usuario> - modera un participante (administrador)\n" +
    "/kick <@usuario> - expulsa un participante (administrador)\n" +
    "/promote <@usuario> - cede o rol de administrador a outro participante (administrador)\n" +
    "/claim - asume o cargo de administrador se o actual leva tempo inactivo\n" +
    "/verify <passcode> - confirma un passcode validado na tenda, resolve todas as posicións a partir del e pecha o evento (administrador)\n" +
    "/events - lista todos os eventos nos que participaches, actuais ou pasados\n" +
    "/privacy - que garda o bot sobre ti\n" +
    "/delete - borra os teus datos",

  "language.usage": () => "Uso: /language <código>. Soportados: en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" non é un idioma soportado. Soportados: en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "O teu idioma agora é o galego.",

  "newevent.usage": (p) =>
    `Uso: /newevent <nome> ou /newevent <nome> | <patrón>. Patrón por defecto: ${p.defaultPattern}. ` +
    `O "|" separa o nome do patrón, p. ex.: /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "Ese patrón non é válido: só pode conter X (letra), 9 (díxito) e * (palabra).",
  "newevent.confirmLeaveUnresolved": (p) =>
    `Agora mesmo estás en "${p.currentEventName}", que aínda non se verificou. Crear un evento novo deixarao atrás. Queres continuar?`,
  "newevent.confirmYesButton": () => "Si, créao",
  "newevent.confirmNoButton": () => "Cancelar",
  "newevent.cancelled": () => "Cancelado — non se creou ningún evento.",
  "newevent.expired": () => "Esa solicitude xa non está dispoñible — envía /newevent de novo se aínda o queres crear.",
  "newevent.confirmed": () => "Entendido — creando o teu evento novo e deixando o anterior.",
  "newevent.created": (p) =>
    `Evento "${p.name}" creado. Código de acceso: ${p.code}\nPatrón: ${p.pattern}\n` +
    `Uníchete automaticamente e marcáronte como de confianza. Reporta o que atopes como "<posición> <valor>", p.ex. "6 GLYPH".\n\n` +
    `Comparte (ou reenvía) a seguinte mensaxe co grupo do evento, ou con quen queiras que axude a resolver o passcode:`,

  "sharetext.text": (p) => `Únete ao relevo de passcode de "${p.name}": abre o bot ${p.bot} e envía:`,
  "sharetext.tapToCopy": () =>
    "Toca o comando de arriba para copialo e despois toca o nome do bot para abrir unha conversa con el. Se é a primeira vez que entras aí, toca primeiro Start; despois pega o comando e envíao.",
  "sharetext.otherLanguages": () => "Quéreo noutro idioma?\nToca aquí abaixo.",
  "sharetext.noCurrentEvent": () => "Non estás en ningún evento. Especifica un código: /sharetext <código> [idioma].",

  "join.usage": () => "Uso: /join <código>.",
  "join.confirmSwitch": (p) => `Xa estás en "${p.currentEventName}". Queres cambiar a "${p.newEventName}"?`,
  "join.confirmSwitchRevive": (p) =>
    `Xa estás en "${p.currentEventName}". "${p.newEventName}" está pechado sen administrador — se cambias, reabriralo e serás o seu administrador/a. Queres continuar?`,
  "join.confirmYesButton": () => "Si, cambiar",
  "join.confirmNoButton": () => "Cancelar",
  "join.switched": (p) => `Cambiaches a "${p.name}".`,
  "join.joined": (p) => `Uníchete a "${p.name}". Reporta o que atopes como "<posición> <valor>", p.ex. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" estaba pechado sen administrador — reabríchelo e agora es o seu administrador/a. Reporta o que atopes como "<posición> <valor>", p.ex. "6 GLYPH".`,
  "join.shareHint": () => "Queres axudar a difundir o evento? Executa /sharetext para obter un texto de convite.",
  "join.alreadyInThisEvent": (p) => `Xa estás en "${p.name}".`,
  "join.cancelled": (p) => `Cancelado — segues en "${p.name}".`,

  "leave.notInEvent": () => "Agora mesmo non estás en ningún evento.",
  "leave.left": (p) => `Saíches de "${p.name}".`,
  "leave.leftPromoted": (p) => `Saíches de "${p.name}". ${p.successor} é agora a persoa administradora.`,
  "leave.autoPromoted": (p) =>
    `Agora es a persoa administradora de "${p.name}" — quen o era antes marchou. Envía /help para ver os comandos que xa podes usar.`,
  "leave.closedAbandoned": (p) =>
    `Saíches de "${p.name}". Non quedaba ninguén apto para asumir o rol de administrador, así que se pechou como inacabado.`,
  "leave.anotherParticipant": () => "Outro participante",

  "current.notInEvent": () => "Agora mesmo non estás en ningún evento. Usa /join <código> ou /newevent para crear un.",
  "current.info": (p) =>
    `Evento actual:\n` +
    `• Nome: ${p.name}\n` +
    `• Código para unirse: ${p.code}\n` +
    `• Patrón do passcode: ${p.pattern}\n` +
    `• Número de participantes: ${p.participantCount}\n` +
    `• Administrador/a actual: ${p.admin}`,
  "current.adminNoUsername": () => "(sen @usuario público)",
  "current.you": () => " (ti)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} coñecidas`,
  "status.supportCount": (p) => `Respaldado por ${p.count}`,
  "status.supportedBy": (p) => `Respaldado por ${p.count} — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Hai demasiadas posibilidades abertas agora mesmo (${p.count}). Pídelle a quen administra o evento que faga /resolve dalgunhas posicións.`,
  "status.moreVariants": (p) =>
    `+${p.count} posibilidades máis — pídelle a quen administra o evento que faga /resolve dalgunhas posicións.`,

  "slotType.letter": () => "unha letra",
  "slotType.digit": () => "un díxito",
  "slotType.word": () => "unha palabra",

  "common.notInEvent": () => "Non estás en ningún evento. Usa /join <código> primeiro.",
  "common.notAdmin": () => "Só quen administra o evento pode facer iso.",
  "common.userNotFound": () => "Non se atopou ese participante. Usa o seu @usuario ou o nome que aparece en /status.",
  "common.invalidPosition": (p) => `A posición debe ser un número entre 1 e ${p.max}.`,

  "submit.usage": () =>
    'Envíao como "<posición> <valor>" (ou /submit <posición> <valor>) para reportar un valor, ' +
    'ou só "<posición>" sen valor para eliminar o teu reporte nesa posición.',
  "submit.recorded": (p) => `Rexistrado: posición ${p.position} = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Actualizado: a posición ${p.position} agora é "${p.value}" (antes era "${p.previous}").`,
  "submit.selfRemoved": (p) => `Eliminado: o teu valor "${p.value}" para a posición ${p.position} xa non consta.`,
  "submit.nothingToRemove": (p) => `Non tiñas reportado nada na posición ${p.position}.`,
  "submit.alreadyRecorded": (p) => `Xa estaba rexistrado: posición ${p.position} = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `A posición ${p.position} xa está confirmada como "${p.value}" por quen administra o evento. Igualmente queda anotado.`,
  "submit.confirmOtherConflict": (p) =>
    `A posición ${p.position} xa ten "${p.existing}" reportado por outra persoa. Tamén queres rexistrar "${p.value}"?`,
  "submit.confirmTypeMismatch": (p) =>
    `A posición ${p.position} espera ${p.expected}, pero "${p.value}" non o parece. Queres rexistralo igualmente?`,
  "submit.confirmYesButton": () => "Si, rexístrao",
  "submit.confirmNoButton": () => "Descartar",
  "submit.cancelled": () => "Descartado — non se rexistrou nada.",

  "photo.caption": (p) => `Posición ${p.position}`,
  "photo.none": () =>
    "Este evento aínda non ten fotos dos portais. Quen o administra pode engadilas enviándome a imaxe na que saen todas.",
  "photos.adminOnly": () => "Só quen administra o evento pode enviar a imaxe coas fotos dos portais.",
  "photos.notImage": () =>
    "Ese ficheiro non é unha imaxe. Envía a imaxe coas fotos dos portais como foto ou como ficheiro de imaxe.",
  "photos.tooBig": () => "Esa imaxe é demasiado grande: o límite é de 20 MB.",
  "photos.limitReached": () => "Chegaches ao límite de imaxes por agora.",
  "photos.processing": () => "Recibida. Busco as fotos dos portais…",
  "photos.confirm": (p) =>
    `Atopei ${p.count} fotos, unha por posición. Comproba que estean completas e na orde correcta. Compártoas con todos?`,
  "photos.mismatch": (p) =>
    `Atopei ${p.count} fotos, pero o passcode ten ${p.expected} posicións e non podo saber cal é cal. Queres compartir a imaxe enteira?`,
  "photos.failed": () => "Non puiden recortar esa imaxe. Queres compartila enteira?",
  "photos.confirmButton": () => "Si, compárteas",
  "photos.wholeButton": () => "Compartir a imaxe enteira",
  "photos.discardButton": () => "Descartar",
  "photos.shared": () =>
    "Fotos compartidas. Agora todos reciben a primeira que necesitan, e a seguinte despois de cada reporte.",
  "photos.sharedWhole": () => "Imaxe compartida con todos.",
  "photos.discarded": () => "Descartada: non se compartiu nada.",
  "photos.alreadySettled": () => "Esa imaxe xa está xestionada.",
  "join.photoHint": () =>
    "Fotos dos portais: envía /photo 5 para recibir a da posición 5, ou /photo para recibilas todas. Despois de cada reporte enviareiche a seguinte.",
  "newevent.photoHint": () =>
    "Tes a imaxe con todas as fotos dos portais? Reenvíame a mensaxe onde aparece, ou envíame o orixinal como ficheiro se o tes. Recortareina e compartirei as fotos con todos.",

  "resolve.usage": () =>
    "Uso: /resolve <posición> <valor>, /resolve <posición> @usuario, /resolve <posición> para listar os valores reportados, ou /resolve só para repasar todas as posicións en discrepancia.",
  "resolve.userNoReport": (p) => `Ese usuario non reportou nada na posición ${p.position}.`,
  "resolve.done": (p) => `Posición ${p.position} resolta como "${p.value}".`,
  "resolve.noCandidates": (p) => `Ninguén reportou nada na posición ${p.position} aínda.`,
  "resolve.candidatesHeader": (p) => `Posición ${p.position} — valores reportados:`,
  "resolve.candidateLine": (p) => `"${p.value}" — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(O número entre parénteses é cantos deses apoios son de confianza.)",
  "resolve.candidatesPrompt": () => "Toca un botón debaixo para resolver con ese valor.",
  "resolve.allHeader": (p) => `${p.count} posicións aínda en discrepancia. Seguinte: posición ${p.position} — valores reportados:`,
  "resolve.allDone": () =>
    "Agora mesmo non hai ningunha posición en discrepancia. Iso non significa que estea verificado: cando teñas probado un passcode na pantalla de canxeo do xogo, confírmao con /verify <passcode> para finalizar e pechar o evento.",

  "unresolve.usage": () => "Uso: /unresolve <posición>.",
  "unresolve.notResolved": (p) => `A posición ${p.position} non está resolta.`,
  "unresolve.done": (p) => `Posición ${p.position} reaberta.`,

  "trust.usage": () => "Uso: /trust <@usuario>.",
  "trust.done": (p) => `${p.name} agora está marcado como de confianza.`,
  "troll.usage": () => "Uso: /troll <@usuario>.",
  "troll.done": (p) => `As achegas de ${p.name} agora quedan excluídas deste evento.`,
  "untrust.usage": () => "Uso: /untrust <@usuario>.",
  "untrust.done": (p) => `Retirouse a marca de confianza de ${p.name}.`,

  "kick.usage": () => "Uso: /kick <@usuario>.",
  "kick.done": (p) => `${p.name} foi expulsado do evento.`,
  "kick.notInEvent": (p) => `${p.name} non é participante deste evento agora mesmo.`,

  "promote.usage": () => "Uso: /promote <@usuario>.",
  "promote.cannotSelf": () => "Xa es quen administra este evento.",
  "promote.notParticipant": (p) => `${p.name} non é participante deste evento agora mesmo.`,
  "promote.done": (p) => `${p.name} agora é quen administra este evento. Ti segues sendo participante.`,
  "promote.youAreNow": (p) => `Agora es quen administra "${p.name}". Envía /help para ver os comandos que xa podes usar.`,

  "claim.cannotSelf": () => "Xa es quen administra este evento.",
  "claim.notEligible": () => "Non podes reclamar o rol de administrador deste evento.",
  "claim.joinedQueue": () => "Engadícheste á cola para asumir o cargo de administrador se quen o ocupa agora non responde.",
  "claim.alreadyQueued": () => "Xa estás esperando a resposta do administrador.",
  "claim.adminRecentlyActive": (p) =>
    `Quen administra o evento estivo activo nos últimos ${p.minutes} minutos, así que aínda non podes reclamar o cargo. Téntao de novo máis tarde.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant} quere ocupar o cargo de administrador de "${p.name}", xa que hai tempo que non estás activo. Queres manter o cargo ou cedelo?`,
  "claim.keepButton": () => "Manter o cargo",
  "claim.acceptButton": () => "Ceder o cargo",
  "claim.opened": (p) =>
    `Avisouse o administrador e ten ${p.minutes} minutos para responder. Se non o fai, volve executar /claim pasado ese tempo para forzar o relevo.`,
  "claim.kept": (p) => `Mantiveches o cargo de administrador de "${p.name}".`,
  "claim.handedOver": (p) => `Cedeches o cargo de administrador de "${p.name}".`,
  "claim.handedOverTimeout": (p) =>
    `Como non respondiches a tempo, o cargo de administrador de "${p.name}" cedeuse automaticamente.`,
  "claim.becameAdmin": (p) =>
    `Agora es a persoa administradora de "${p.name}" tras reclamar o cargo por inactividade. Envía /help para ver os comandos que xa podes usar.`,
  "claim.alreadyResolved": () => "Esta petición xa se resolveu.",

  "verify.usage": () => "Uso: /verify <passcode>. Pega o passcode exacto que o xogo confirmou como correcto ao canxealo.",
  "verify.matched": () => "Passcode confirmado — todas as posicións resolvéronse en consecuencia. Pechando o evento…",
  "verify.stillUnresolved": (p) => `Resolve antes estas posicións: ${p.positions}.`,
  "verify.finalMessage": (p) => `Passcode final de "${p.name}":`,
  "verify.closed": () => "Evento pechado. O passcode final enviouse a todos os participantes.",
  "verify.noMatch": () =>
    "Ese passcode non coincide con ningunha combinación dos valores reportados actualmente. Comproba o que pegaches — tamén pode ser que falte algún candidato por reportar.",
  "verify.ambiguous": () =>
    "Ese passcode coincide con máis dunha combinación posible dos valores reportados actualmente, así que non se pode saber cal é a correcta automaticamente. Resolve antes algunhas posicións manualmente.",
  "verify.overwhelmed": () =>
    "Hai demasiadas posibilidades abertas para comprobalo agora mesmo. Resolve antes algunhas posicións manualmente e volve tentar /verify.",

  "privacy.link": (p) => `Que gardo sobre ti, quen pode velo e como borralo: ${p.url}`,
  "delete.confirm": () =>
    "Queres borrar os teus datos? Sacareite do evento actual e borrarei a conta, o nome de usuario, o idioma e o historial. Se o administras, outra persoa asumirá o rol, ou pecharase se ninguén pode.\n\nOs valores que reportaches quedan, sen o teu nome. Non se pode desfacer.\n\n⚠️ Durante 24 horas non poderás volver usarme: non poderás volver entrar neste evento nin en ningún outro, nin recibirás o passcode. Durante ese tempo só conservo o teu identificador de Telegram, para aplicar o bloqueo, e despois tamén o borro.",
  "delete.confirmYesButton": () => "Si, bórraos",
  "delete.confirmNoButton": () => "Cancelar",
  "delete.cancelled": () => "Cancelado: non se borrou nada.",
  "delete.done": () => "Feito: os teus datos borráronse. Poderás volver usarme dentro de 24 horas, comezando de cero.",
  "delete.blocked": (p) => `Borraches os teus datos e agora mesmo non podes usarme. Poderás volver dentro de ${p.hours} h, comezando de cero.`,

  "events.none": () => "Aínda non participaches en ningún evento.",
  "events.list": (p) => `Os teus eventos:\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "activo" : p.reason === "completed" ? "pechado, completado" : p.reason === "abandoned" ? "pechado, abandonado" : "pechado";
    if (p.isCurrent) status += ", actual";
    const suffix = p.isAdmin ? " — es o/a administrador/a" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
};

const eu: Catalog = {
  "common.genericError": () => "Zerbait gaizki joan da. Saiatu berriro.",
  "usage.alert": (p) =>
    `Botak gaurko datu-basearen doako irakurketen %${p.reads} eta idazketen %${p.writes} erabili ditu. %100era iristean, guztientzat geldituko da 00:00 UTC arte. Cloudflareren ordainpeko planera pasatzeak minutu gutxitan kendu ohi du muga.`,
  "common.eventNotFound": () => "Ez da kode horrekin ekitaldi aktiborik aurkitu.",
  "common.eventClosed": () => "Ekitaldi hori itxita dago.",

  "notice.unofficial": () => "Zaleen proiektu ez-ofiziala",
  "notice.trademark": () =>
    "Ingress Niantic Spatial-en marka da. Proiektu honek ez du loturarik Niantic Spatial-ekin, eta ez du haren babesik.",
  "start.welcome": () =>
    "Ongi etorri! Bot honek Ingress First Saturday bateko partaideei laguntzen die ekitaldiaren pasakodea denbora errealean elkarlanean osatzen.\n\n" +
    "Erabili /join <kodea> norbaitek sortutako ekitaldi batera batzeko, edo /newevent bat zeuk sortzeko. Bidali /help komando guztiak ikusteko.",
  "help.text": () =>
    "Komandoak:\n" +
    "/language <kodea> - zure hizkuntza ezartzen du (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <izena> [| <eredua>] - ekitaldi bat sortzen du\n" +
    "/sharetext [kodea] [hizkuntza] - partekatzeko gonbidapen-testu bat lortzen du (lehenetsita, zure uneko ekitaldia)\n" +
    "/join <kodea> - ekitaldi batera batzen zaitu\n" +
    "/leave - uneko ekitaldia uzten du\n" +
    "/current - uneko ekitaldia, nork administratzen duen eta partaide kopurua erakusten ditu\n" +
    '"<posizioa> <balioa>" edo /submit - balio bat jakinarazten du\n' +
    '"<posizioa>" bakarrik (balio gabe) - posizio horretan zure jakinarazpena kentzen du\n' +
    "/status - uneko pasakodea erakusten du\n" +
    "/photo [<posizioa>] - jaso portal baten argazkia, edo guztiak\n" +
    "/resolve <posizioa> [<balioa|@erabiltzailea>] - desadostasun bat ebazten du, edo jakinarazitako balioak botoi gisa zerrendatzen ditu (administratzailea)\n" +
    "/resolve - desadostasunean dauden posizio guztiak banan-banan errepasatzen ditu (administratzailea)\n" +
    "/unresolve <posizioa> - ebatzitako posizio bat berrirekitzen du (administratzailea)\n" +
    "/trust, /troll, /untrust <@erabiltzailea> - partaide bat moderatzen du (administratzailea)\n" +
    "/kick <@erabiltzailea> - partaide bat kanporatzen du (administratzailea)\n" +
    "/promote <@erabiltzailea> - administratzaile rola beste partaide bati ematen dio (administratzailea)\n" +
    "/claim - administratzaile kargua hartzen du, unekoa denbora batez inaktibo egon bada\n" +
    "/verify <passcode> - dendan balioztatutako pasakode bat berresten du, hortik posizio guztiak ebatzi eta ekitaldia ixten du (administratzailea)\n" +
    "/events - parte hartu duzun ekitaldi guztiak zerrendatzen ditu, unekoak zein iraganekoak\n" +
    "/privacy - botak zuri buruz zer gordetzen duen\n" +
    "/delete - zure datuak ezabatzen ditu",

  "language.usage": () => "Erabilera: /language <kodea>. Onartuak: en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" ez da onartutako hizkuntza bat. Onartuak: en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "Zure hizkuntza orain euskara da.",

  "newevent.usage": (p) =>
    `Erabilera: /newevent <izena> edo /newevent <izena> | <eredua>. Eredu lehenetsia: ${p.defaultPattern}. ` +
    `"|" ikurrak izena eta eredua bereizten ditu, adib.: /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "Eredu hori ez da baliozkoa: X (letra), 9 (zenbakia) eta * (hitza) baino ezin ditu izan.",
  "newevent.confirmLeaveUnresolved": (p) =>
    `Orain "${p.currentEventName}" ekitaldian zaude, eta oraindik ez da egiaztatu. Ekitaldi berri bat sortzeak hura atzean utziko du. Jarraitu nahi duzu?`,
  "newevent.confirmYesButton": () => "Bai, sortu",
  "newevent.confirmNoButton": () => "Utzi",
  "newevent.cancelled": () => "Utzita — ez da ekitaldirik sortu.",
  "newevent.expired": () => "Eskaera hori jada ez dago erabilgarri — bidali /newevent berriro oraindik sortu nahi baduzu.",
  "newevent.confirmed": () => "Ados — zure ekitaldi berria sortzen eta aurrekoa uzten.",
  "newevent.created": (p) =>
    `"${p.name}" ekitaldia sortu da. Batzeko kodea: ${p.code}\nEredua: ${p.pattern}\n` +
    `Automatikoki batu zara eta fidagarritzat markatu zaitu. Aurkitzen duzuna "<posizioa> <balioa>" gisa jakinarazi, adib. "6 GLYPH".\n\n` +
    `Partekatu (edo birbidali) beheko mezua ekitaldiaren taldearekin, edo pasakodea ebazten lagundu nahi duen edonorekin:`,

  "sharetext.text": (p) => `Batu "${p.name}" ekitaldiaren pasakode-errelebora: ireki ${p.bot} bota eta bidali:`,
  "sharetext.tapToCopy": () =>
    "Sakatu goiko komandoa kopiatzeko, eta gero sakatu botaren izena harekin elkarrizketa bat irekitzeko. Lehen aldia bada, sakatu lehenik Start; ondoren itsatsi komandoa eta bidali.",
  "sharetext.otherLanguages": () => "Beste hizkuntza batean nahi duzu?\nSakatu behean.",
  "sharetext.noCurrentEvent": () => "Ez zaude ekitaldi batean. Zehaztu kode bat: /sharetext <kodea> [hizkuntza].",

  "join.usage": () => "Erabilera: /join <kodea>.",
  "join.confirmSwitch": (p) => `Jada "${p.currentEventName}" ekitaldian zaude. "${p.newEventName}" ekitaldira aldatu nahi duzu?`,
  "join.confirmSwitchRevive": (p) =>
    `Jada "${p.currentEventName}" ekitaldian zaude. "${p.newEventName}" itxita dago administratzailerik gabe — aldatzen baduzu, berrirekiko duzu eta haren administratzaile bihurtuko zara. Jarraitu nahi duzu?`,
  "join.confirmYesButton": () => "Bai, aldatu",
  "join.confirmNoButton": () => "Utzi",
  "join.switched": (p) => `"${p.name}" ekitaldira aldatu zara.`,
  "join.joined": (p) => `"${p.name}" ekitaldira batu zara. Aurkitzen duzuna "<posizioa> <balioa>" gisa jakinarazi, adib. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" itxita zegoen administratzailerik gabe — berrireki duzu eta orain haren administratzaile zara. Aurkitzen duzuna "<posizioa> <balioa>" gisa jakinarazi, adib. "6 GLYPH".`,
  "join.shareHint": () => "Ekitaldia zabaltzen lagundu nahi duzu? Exekutatu /sharetext gonbidapen-testu bat lortzeko.",
  "join.alreadyInThisEvent": (p) => `Jada "${p.name}" ekitaldian zaude.`,
  "join.cancelled": (p) => `Utzita — "${p.name}" ekitaldian jarraitzen duzu.`,

  "leave.notInEvent": () => "Orain ez zaude inongo ekitaldian.",
  "leave.left": (p) => `"${p.name}" utzi duzu.`,
  "leave.leftPromoted": (p) => `"${p.name}" utzi duzu. ${p.successor} da orain haren administratzailea.`,
  "leave.autoPromoted": (p) =>
    `Orain "${p.name}" ekitaldiaren administratzailea zara — aurreko administratzailea joan egin da. Bidali /help orain erabil ditzakezun komandoak ikusteko.`,
  "leave.closedAbandoned": (p) =>
    `"${p.name}" utzi duzu. Ekitaldian ez zen inor geratzen administratzaile kargua hartzeko gai zenik, beraz amaitu gabe itxi da.`,
  "leave.anotherParticipant": () => "Beste partaide bat",

  "current.notInEvent": () => "Orain ez zaude inongo ekitaldian. Erabili /join <kodea> edo /newevent bat sortzeko.",
  "current.info": (p) =>
    `Uneko ekitaldia:\n` +
    `• Izena: ${p.name}\n` +
    `• Batzeko kodea: ${p.code}\n` +
    `• Pasakodearen eredua: ${p.pattern}\n` +
    `• Partaide kopurua: ${p.participantCount}\n` +
    `• Uneko administratzailea: ${p.admin}`,
  "current.adminNoUsername": () => "(@erabiltzaile publikorik ez)",
  "current.you": () => " (zu)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} ezagunak`,
  "status.supportCount": (p) => `${p.count} lagunek babestua`,
  "status.supportedBy": (p) => `${p.count} lagunek babestua — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Orain gehiegi dira aukera irekiak (${p.count}). Eskatu ekitaldiaren administratzaileari posizio batzuk /resolve egiteko.`,
  "status.moreVariants": (p) =>
    `+${p.count} aukera gehiago — eskatu ekitaldiaren administratzaileari posizio batzuk /resolve egiteko.`,

  "slotType.letter": () => "letra bat",
  "slotType.digit": () => "zenbaki bat",
  "slotType.word": () => "hitz bat",

  "common.notInEvent": () => "Ez zaude ekitaldi batean. Erabili lehenengo /join <kodea>.",
  "common.notAdmin": () => "Ekitaldiaren administratzaileak bakarrik egin dezake hori.",
  "common.userNotFound": () => "Ez da partaide hori aurkitu. Erabili haren @erabiltzailea edo /status-en agertzen den izena.",
  "common.invalidPosition": (p) => `Posizioak 1 eta ${p.max} arteko zenbaki bat izan behar du.`,

  "submit.usage": () =>
    'Bidali "<posizioa> <balioa>" gisa (edo /submit <posizioa> <balioa>) balio bat jakinarazteko, ' +
    'edo "<posizioa>" bakarrik, balio gabe, posizio horretan zure jakinarazpena kentzeko.',
  "submit.recorded": (p) => `Erregistratuta: ${p.position} posizioa = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Eguneratuta: ${p.position} posizioa orain "${p.value}" da (lehen "${p.previous}" zen).`,
  "submit.selfRemoved": (p) => `Kenduta: ${p.position} posizioan zenuen "${p.value}" balioa ez da jada jakinarazita.`,
  "submit.nothingToRemove": (p) => `Ez zenuen ezer jakinarazi ${p.position} posizioan.`,
  "submit.alreadyRecorded": (p) => `Jada erregistratuta zegoen: ${p.position} posizioa = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `${p.position} posizioa jada "${p.value}" gisa berretsi du ekitaldiaren administratzaileak. Hala ere, oharra hartu da.`,
  "submit.confirmOtherConflict": (p) =>
    `${p.position} posizioan jada "${p.existing}" jakinarazi du beste norbaitek. "${p.value}" ere erregistratu nahi duzu?`,
  "submit.confirmTypeMismatch": (p) =>
    `${p.position} posizioak ${p.expected} espero du, baina "${p.value}" ez dirudi hori. Hala ere erregistratu nahi duzu?`,
  "submit.confirmYesButton": () => "Bai, erregistratu",
  "submit.confirmNoButton": () => "Baztertu",
  "submit.cancelled": () => "Baztertuta — ez da ezer erregistratu.",

  "photo.caption": (p) => `${p.position}. posizioa`,
  "photo.none": () =>
    "Ekitaldi honek ez du oraindik portalen argazkirik. Administratzaileak gehi ditzake, guztiak agertzen diren irudia niri bidaliz.",
  "photos.adminOnly": () => "Ekitaldiaren administratzaileak bakarrik bidal dezake portalen argazkiak dituen irudia.",
  "photos.notImage": () =>
    "Fitxategi hori ez da irudi bat. Bidali portalen argazkiak dituen irudia argazki gisa edo irudi-fitxategi gisa.",
  "photos.tooBig": () => "Irudi hori handiegia da: muga 20 MB da.",
  "photos.limitReached": () => "Oraingoz irudien mugara iritsi zara.",
  "photos.processing": () => "Jasota. Portalen argazkiak bilatzen…",
  "photos.confirm": (p) =>
    `${p.count} argazki aurkitu ditut, posizio bakoitzeko bat. Egiaztatu osorik eta ordena egokian daudela. Guztiekin partekatu?`,
  "photos.mismatch": (p) =>
    `${p.count} argazki aurkitu ditut, baina pasakodeak ${p.expected} posizio ditu, eta ezin dut jakin zein den zein. Irudi osoa partekatu nahi duzu?`,
  "photos.failed": () => "Ezin izan dut irudi hori moztu. Osorik partekatu nahi duzu?",
  "photos.confirmButton": () => "Bai, partekatu",
  "photos.wholeButton": () => "Partekatu irudi osoa",
  "photos.discardButton": () => "Baztertu",
  "photos.shared": () =>
    "Argazkiak partekatuta. Orain bakoitzak behar duen lehena jasoko du, eta hurrengoa jakinarazpen bakoitzaren ondoren.",
  "photos.sharedWhole": () => "Irudia guztiekin partekatuta.",
  "photos.discarded": () => "Baztertuta: ez da ezer partekatu.",
  "photos.alreadySettled": () => "Irudi hori dagoeneko kudeatuta dago.",
  "join.photoHint": () =>
    "Portalen argazkiak: bidali /photo 5 5. posizioko argazkia jasotzeko, edo /photo guztiak jasotzeko. Jakinarazpen bakoitzaren ondoren hurrengoa bidaliko dizut.",
  "newevent.photoHint": () =>
    "Portal guztien argazkiak dituen irudia duzu? Birbidali irudia duen mezua, edo bidali jatorrizkoa fitxategi gisa, baldin baduzu. Moztu eta argazkiak guztiekin partekatuko ditut.",

  "resolve.usage": () =>
    "Erabilera: /resolve <posizioa> <balioa>, /resolve <posizioa> @erabiltzailea, /resolve <posizioa> jakinarazitako balioak zerrendatzeko, edo /resolve bakarrik desadostasunean dauden posizio guztiak errepasatzeko.",
  "resolve.userNoReport": (p) => `Erabiltzaile horrek ez du ezer jakinarazi ${p.position} posizioan.`,
  "resolve.done": (p) => `${p.position} posizioa "${p.value}" gisa ebatzi da.`,
  "resolve.noCandidates": (p) => `Inork ez du oraindik ezer jakinarazi ${p.position} posizioan.`,
  "resolve.candidatesHeader": (p) => `${p.position} posizioa — jakinarazitako balioak:`,
  "resolve.candidateLine": (p) => `"${p.value}" — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(Parentesi arteko zenbakiak babes horietatik zenbat diren fidagarriak adierazten du.)",
  "resolve.candidatesPrompt": () => "Sakatu beheko botoi bat balio horrekin ebazteko.",
  "resolve.allHeader": (p) => `${p.count} posizio daude oraindik desadostasunean. Hurrengoa: ${p.position} posizioa — jakinarazitako balioak:`,
  "resolve.allDone": () =>
    "Orain ez dago desadostasunean dagoen posiziorik. Horrek ez du esan nahi egiaztatuta dagoenik: jokoaren trukatze-pantailan pasakode bat probatu ondoren, berretsi /verify <passcode> bidez ekitaldia amaitu eta ixteko.",

  "unresolve.usage": () => "Erabilera: /unresolve <posizioa>.",
  "unresolve.notResolved": (p) => `${p.position} posizioa ez dago ebatzita.`,
  "unresolve.done": (p) => `${p.position} posizioa berrireki da.`,

  "trust.usage": () => "Erabilera: /trust <@erabiltzailea>.",
  "trust.done": (p) => `${p.name} orain fidagarritzat markatuta dago.`,
  "troll.usage": () => "Erabilera: /troll <@erabiltzailea>.",
  "troll.done": (p) => `${p.name}-ren ekarpenak orain ekitaldi honetatik kanpo geratzen dira.`,
  "untrust.usage": () => "Erabilera: /untrust <@erabiltzailea>.",
  "untrust.done": (p) => `${p.name}-ren fidagarritasun-marka kendu da.`,

  "kick.usage": () => "Erabilera: /kick <@erabiltzailea>.",
  "kick.done": (p) => `${p.name} ekitaldi honetatik kanporatu da.`,
  "kick.notInEvent": (p) => `${p.name} ez da orain ekitaldi honetako partaide.`,

  "promote.usage": () => "Erabilera: /promote <@erabiltzailea>.",
  "promote.cannotSelf": () => "Jada zu zara ekitaldi honen administratzailea.",
  "promote.notParticipant": (p) => `${p.name} ez da orain ekitaldi honetako partaide.`,
  "promote.done": (p) => `${p.name} da orain ekitaldi honen administratzailea. Zu partaide izaten jarraitzen duzu.`,
  "promote.youAreNow": (p) => `Orain zu zara "${p.name}" ekitaldiaren administratzailea. Bidali /help orain erabil ditzakezun komandoak ikusteko.`,

  "claim.cannotSelf": () => "Jada zu zara ekitaldi honen administratzailea.",
  "claim.notEligible": () => "Ez zara ekitaldi honen administratzaile rola eskatzeko gai.",
  "claim.joinedQueue": () => "Uneko administratzaileak erantzuten ez badu administratzaile kargua hartzeko ilarara batu zara.",
  "claim.alreadyQueued": () => "Jada administratzailearen erantzunaren zain zaude.",
  "claim.adminRecentlyActive": (p) =>
    `Administratzailea azken ${p.minutes} minutuetan aktibo egon da, beraz oraindik ezin duzu kargua eskatu. Saiatu berriro geroago.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant}-ek "${p.name}" ekitaldiaren administratzaile kargua hartu nahi du, aspaldi aktibo egon ez zarelako. Kargua mantendu nahi duzu, ala eman nahi duzu?`,
  "claim.keepButton": () => "Mantendu kargua",
  "claim.acceptButton": () => "Eman kargua",
  "claim.opened": (p) =>
    `Administratzaileari jakinarazi zaio eta ${p.minutes} minutu ditu erantzuteko. Erantzuten ez badu, exekutatu /claim berriro epe hori igarota, aldaketa behartzeko.`,
  "claim.kept": (p) => `"${p.name}" ekitaldiaren administratzaile kargua mantendu duzu.`,
  "claim.handedOver": (p) => `"${p.name}" ekitaldiaren administratzaile kargua eman duzu.`,
  "claim.handedOverTimeout": (p) =>
    `Garaiz erantzun ez duzunez, "${p.name}" ekitaldiaren administratzaile kargua automatikoki eman da.`,
  "claim.becameAdmin": (p) =>
    `Orain zu zara "${p.name}" ekitaldiaren administratzailea, inaktibitateagatik kargua eskatu ondoren. Bidali /help orain erabil ditzakezun komandoak ikusteko.`,
  "claim.alreadyResolved": () => "Eskaera hau jada ebatzi da.",

  "verify.usage": () => "Erabilera: /verify <passcode>. Itsatsi jokoak trukatzean zuzentzat berretsi duen pasakode zehatza.",
  "verify.matched": () => "Pasakodea berretsi da — posizio guztiak horren arabera ebatzi dira. Ekitaldia ixten…",
  "verify.stillUnresolved": (p) => `Ebatzi lehenengo posizio hauek: ${p.positions}.`,
  "verify.finalMessage": (p) => `"${p.name}" ekitaldiaren azken pasakodea:`,
  "verify.closed": () => "Ekitaldia itxi da. Azken pasakodea partaide guztiei bidali zaie.",
  "verify.noMatch": () =>
    "Pasakode hori ez dator bat orain jakinarazitako balioen inolako konbinaziorekin. Egiaztatu itsatsi duzuna — baliteke jakinarazi gabeko hautagairen bat falta izatea ere.",
  "verify.ambiguous": () =>
    "Pasakode hori orain jakinarazitako balioen konbinazio bat baino gehiagorekin dator bat, beraz ezin da automatikoki jakin zein den zuzena. Ebatzi lehenengo posizio batzuk eskuz.",
  "verify.overwhelmed": () =>
    "Orain gehiegi dira aukera irekiak hori egiaztatzeko. Ebatzi lehenengo posizio batzuk eskuz, eta saiatu berriro /verify-rekin.",

  "privacy.link": (p) => `Zuri buruz zer gordetzen dudan, nork ikus dezakeen eta nola ezabatu: ${p.url}`,
  "delete.confirm": () =>
    "Zure datuak ezabatu nahi dituzu? Uneko ekitalditik aterako zaitut eta kontua, erabiltzaile-izena, hizkuntza eta historia ezabatuko ditut. Administratzailea bazara, beste norbaitek hartuko du rola, edo itxi egingo da inork ezin badu.\n\nJakinarazi dituzun balioak geratzen dira, zure izenik gabe. Ezin da desegin.\n\n⚠️ 24 orduz ezin izango nauzu berriro erabili: ezin izango zara ekitaldi honetara itzuli ez beste batean sartu, eta ez duzu pasakodea jasoko. Denbora horretan zure Telegram identifikatzailea bakarrik gordetzen dut, blokeoa aplikatzeko, eta gero hori ere ezabatzen dut.",
  "delete.confirmYesButton": () => "Bai, ezabatu",
  "delete.confirmNoButton": () => "Utzi",
  "delete.cancelled": () => "Bertan behera utzita: ez da ezer ezabatu.",
  "delete.done": () => "Eginda: zure datuak ezabatu dira. 24 ordu barru erabili ahal izango nauzu berriro, hutsetik hasita.",
  "delete.blocked": (p) => `Zure datuak ezabatu zenituen eta oraingoz ezin nauzu erabili. ${p.hours} h barru itzuli ahal izango zara, hutsetik hasita.`,

  "events.none": () => "Oraindik ez duzu ekitaldi batean ere parte hartu.",
  "events.list": (p) => `Zure ekitaldiak:\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "aktibo" : p.reason === "completed" ? "itxita, amaituta" : p.reason === "abandoned" ? "itxita, abandonatuta" : "itxita";
    if (p.isCurrent) status += ", unekoa";
    const suffix = p.isAdmin ? " — zu zara administratzailea" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
};

const pt: Catalog = {
  "common.genericError": () => "Ocorreu um erro. Tente novamente.",
  "usage.alert": (p) =>
    `O bot usou ${p.reads}% das leituras gratuitas de hoje do banco de dados e ${p.writes}% das gravações. Em 100%, ele para de funcionar para todos até 00:00 UTC. Mudar para o plano pago da Cloudflare costuma remover o limite em poucos minutos.`,
  "common.eventNotFound": () => "Não foi encontrado nenhum evento ativo com esse código.",
  "common.eventClosed": () => "Esse evento está encerrado.",

  "notice.unofficial": () => "Projeto de fãs não oficial",
  "notice.trademark": () =>
    "Ingress é uma marca da Niantic Spatial. Este projeto não é afiliado à Niantic Spatial nem endossado por ela.",
  "start.welcome": () =>
    "Bem-vindo! Este bot ajuda um grupo de participantes de um Ingress First Saturday a montar o passcode do evento em tempo real.\n\n" +
    "Use /join <código> para entrar em um evento que alguém já criou, ou /newevent para criar um você mesmo. Envie /help para ver todos os comandos.",
  "help.text": () =>
    "Comandos:\n" +
    "/language <código> - define seu idioma (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <nome> [| <padrão>] - cria um evento\n" +
    "/sharetext [código] [idioma] - obtém uma mensagem de convite para compartilhar (por padrão, seu evento atual)\n" +
    "/join <código> - entra em um evento\n" +
    "/leave - sai do evento atual\n" +
    "/current - mostra o evento atual, quem o administra e o número de participantes\n" +
    '"<posição> <valor>" ou /submit - reporta um valor\n' +
    '"<posição>" sozinha (sem valor) - remove seu próprio report nessa posição\n' +
    "/status - mostra o passcode atual\n" +
    "/photo [<posição>] - recebe a foto de um portal, ou todas\n" +
    "/resolve <posição> [<valor|@usuário>] - resolve uma discrepância, ou lista os valores reportados como botões (administrador)\n" +
    "/resolve - percorre todas as posições ainda em discrepância, uma a uma (administrador)\n" +
    "/unresolve <posição> - reabre uma posição resolvida (administrador)\n" +
    "/trust, /troll, /untrust <@usuário> - modera um participante (administrador)\n" +
    "/kick <@usuário> - remove um participante (administrador)\n" +
    "/promote <@usuário> - passa o papel de administrador a outro participante (administrador)\n" +
    "/claim - assume o papel de administrador se o atual estiver inativo há um tempo\n" +
    "/verify <passcode> - confirma um passcode validado na loja, resolve todas as posições a partir dele e encerra o evento (administrador)\n" +
    "/events - lista todos os eventos dos quais você participou, atuais ou passados\n" +
    "/privacy - o que o bot guarda sobre você\n" +
    "/delete - apaga seus dados",

  "language.usage": () => "Uso: /language <código>. Suportados: en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" não é um idioma suportado. Suportados: en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "Seu idioma agora é o português.",

  "newevent.usage": (p) =>
    `Uso: /newevent <nome> ou /newevent <nome> | <padrão>. Padrão predefinido: ${p.defaultPattern}. ` +
    `O "|" separa o nome do padrão, ex.: /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "Esse padrão não é válido: só pode conter X (letra), 9 (dígito) e * (palavra).",
  "newevent.confirmLeaveUnresolved": (p) =>
    `Você está atualmente em "${p.currentEventName}", que ainda não foi verificado. Criar um novo evento vai deixá-lo para trás. Continuar?`,
  "newevent.confirmYesButton": () => "Sim, criar",
  "newevent.confirmNoButton": () => "Cancelar",
  "newevent.cancelled": () => "Cancelado — nenhum evento foi criado.",
  "newevent.expired": () => "Esse pedido já não está disponível — envie /newevent de novo se ainda quiser criá-lo.",
  "newevent.confirmed": () => "Entendido — criando seu novo evento e deixando o anterior.",
  "newevent.created": (p) =>
    `Evento "${p.name}" criado. Código de acesso: ${p.code}\nPadrão: ${p.pattern}\n` +
    `Você entrou automaticamente e foi marcado como de confiança. Reporte o que encontrar como "<posição> <valor>", ex. "6 GLYPH".\n\n` +
    `Compartilhe (ou reenvie) a mensagem abaixo com o grupo do evento, ou com quem quiser que ajude a resolver o passcode:`,

  "sharetext.text": (p) => `Entre no revezamento de passcode de "${p.name}": abra o bot ${p.bot} e envie:`,
  "sharetext.tapToCopy": () =>
    "Toque no comando acima para copiá-lo e depois toque no nome do bot para abrir uma conversa com ele. Se for a primeira vez, toque primeiro em Start; depois cole o comando e envie-o.",
  "sharetext.otherLanguages": () => "Quer em outro idioma?\nToque abaixo.",
  "sharetext.noCurrentEvent": () => "Você não está em nenhum evento. Especifique um código: /sharetext <código> [idioma].",

  "join.usage": () => "Uso: /join <código>.",
  "join.confirmSwitch": (p) => `Você já está em "${p.currentEventName}". Mudar para "${p.newEventName}"?`,
  "join.confirmSwitchRevive": (p) =>
    `Você já está em "${p.currentEventName}". "${p.newEventName}" está encerrado sem administrador — se mudar, vai reabri-lo e passará a ser o seu administrador. Continuar?`,
  "join.confirmYesButton": () => "Sim, mudar",
  "join.confirmNoButton": () => "Cancelar",
  "join.switched": (p) => `Mudou para "${p.name}".`,
  "join.joined": (p) => `Entrou em "${p.name}". Reporte o que encontrar como "<posição> <valor>", ex. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" estava encerrado sem administrador — você o reabriu e agora é o seu administrador. Reporte o que encontrar como "<posição> <valor>", ex. "6 GLYPH".`,
  "join.shareHint": () => "Quer ajudar a divulgar o evento? Execute /sharetext para obter uma mensagem de convite.",
  "join.alreadyInThisEvent": (p) => `Você já está em "${p.name}".`,
  "join.cancelled": (p) => `Cancelado — você continua em "${p.name}".`,

  "leave.notInEvent": () => "Você não está atualmente em nenhum evento.",
  "leave.left": (p) => `Saiu de "${p.name}".`,
  "leave.leftPromoted": (p) => `Saiu de "${p.name}". ${p.successor} é agora o seu administrador.`,
  "leave.autoPromoted": (p) =>
    `Você agora é o administrador de "${p.name}" — o administrador anterior saiu. Envie /help para ver os comandos que já pode usar.`,
  "leave.closedAbandoned": (p) =>
    `Saiu de "${p.name}". Não sobrou ninguém elegível para assumir o papel de administrador, por isso foi encerrado como inacabado.`,
  "leave.anotherParticipant": () => "Outro participante",

  "current.notInEvent": () => "Você não está atualmente em nenhum evento. Use /join <código> ou /newevent para criar um.",
  "current.info": (p) =>
    `Evento atual:\n` +
    `• Nome: ${p.name}\n` +
    `• Código para entrar: ${p.code}\n` +
    `• Padrão do passcode: ${p.pattern}\n` +
    `• Participantes: ${p.participantCount}\n` +
    `• Administrador atual: ${p.admin}`,
  "current.adminNoUsername": () => "(sem @usuário público)",
  "current.you": () => " (você)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} conhecidas`,
  "status.supportCount": (p) => `Apoiado por ${p.count}`,
  "status.supportedBy": (p) => `Apoiado por ${p.count} — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Há possibilidades demais em aberto agora (${p.count}). Peça ao administrador do evento para fazer /resolve em algumas posições.`,
  "status.moreVariants": (p) =>
    `+${p.count} possibilidades a mais — peça ao administrador do evento para fazer /resolve em algumas posições.`,

  "slotType.letter": () => "uma letra",
  "slotType.digit": () => "um dígito",
  "slotType.word": () => "uma palavra",

  "common.notInEvent": () => "Você não está em nenhum evento. Use /join <código> primeiro.",
  "common.notAdmin": () => "Só o administrador do evento pode fazer isso.",
  "common.userNotFound": () => "Não foi possível encontrar esse participante. Use o @usuário dele ou o nome mostrado em /status.",
  "common.invalidPosition": (p) => `A posição deve ser um número entre 1 e ${p.max}.`,

  "submit.usage": () =>
    'Envie como "<posição> <valor>" (ou /submit <posição> <valor>) para reportar um valor, ' +
    'ou apenas "<posição>" sem valor para remover seu próprio report nessa posição.',
  "submit.recorded": (p) => `Registrado: posição ${p.position} = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Atualizado: a posição ${p.position} agora é "${p.value}" (era "${p.previous}").`,
  "submit.selfRemoved": (p) => `Removido: o seu valor "${p.value}" para a posição ${p.position} não está mais reportado.`,
  "submit.nothingToRemove": (p) => `Você não tinha reportado nada na posição ${p.position}.`,
  "submit.alreadyRecorded": (p) => `Já estava registrado: posição ${p.position} = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `A posição ${p.position} já está confirmada como "${p.value}" pelo administrador do evento. Mesmo assim, ficou anotado.`,
  "submit.confirmOtherConflict": (p) =>
    `A posição ${p.position} já tem "${p.existing}" reportado por outra pessoa. Também quer registrar "${p.value}"?`,
  "submit.confirmTypeMismatch": (p) =>
    `A posição ${p.position} espera ${p.expected}, mas "${p.value}" não parece ser isso. Registrar mesmo assim?`,
  "submit.confirmYesButton": () => "Sim, registrar",
  "submit.confirmNoButton": () => "Descartar",
  "submit.cancelled": () => "Descartado — nada foi registrado.",

  "photo.caption": (p) => `Posição ${p.position}`,
  "photo.none": () =>
    "Este evento ainda não tem fotos dos portais. Quem o administra pode adicioná-las me enviando a imagem em que todas aparecem.",
  "photos.adminOnly": () => "Só quem administra o evento pode enviar a imagem com as fotos dos portais.",
  "photos.notImage": () =>
    "Esse arquivo não é uma imagem. Envie a imagem com as fotos dos portais como foto ou como arquivo de imagem.",
  "photos.tooBig": () => "Essa imagem é grande demais: o limite é de 20 MB.",
  "photos.limitReached": () => "Você atingiu o limite de imagens por enquanto.",
  "photos.processing": () => "Recebida. Procurando as fotos dos portais…",
  "photos.confirm": (p) =>
    `Encontrei ${p.count} fotos, uma por posição. Confira se estão completas e na ordem certa. Compartilho com todos?`,
  "photos.mismatch": (p) =>
    `Encontrei ${p.count} fotos, mas o passcode tem ${p.expected} posições e não consigo saber qual é qual. Quer compartilhar a imagem inteira?`,
  "photos.failed": () => "Não consegui recortar essa imagem. Quer compartilhá-la inteira?",
  "photos.confirmButton": () => "Sim, compartilhar",
  "photos.wholeButton": () => "Compartilhar a imagem inteira",
  "photos.discardButton": () => "Descartar",
  "photos.shared": () =>
    "Fotos compartilhadas. Agora todos recebem a primeira de que precisam, e a seguinte depois de cada report.",
  "photos.sharedWhole": () => "Imagem compartilhada com todos.",
  "photos.discarded": () => "Descartada: nada foi compartilhado.",
  "photos.alreadySettled": () => "Essa imagem já foi tratada.",
  "join.photoHint": () =>
    "Fotos dos portais: envie /photo 5 para receber a da posição 5, ou /photo para receber todas. Depois de cada report, eu envio a seguinte.",
  "newevent.photoHint": () =>
    "Você tem a imagem com todas as fotos dos portais? Encaminhe para mim a mensagem com ela, ou envie o original como arquivo, se você o tiver. Eu a recorto e compartilho as fotos com todos.",

  "resolve.usage": () =>
    "Uso: /resolve <posição> <valor>, /resolve <posição> @usuário, /resolve <posição> para listar os valores reportados, ou /resolve sozinho para percorrer todas as posições em discrepância.",
  "resolve.userNoReport": (p) => `Esse usuário não reportou nada na posição ${p.position}.`,
  "resolve.done": (p) => `Posição ${p.position} resolvida como "${p.value}".`,
  "resolve.noCandidates": (p) => `Ninguém reportou nada na posição ${p.position} ainda.`,
  "resolve.candidatesHeader": (p) => `Posição ${p.position} — valores reportados:`,
  "resolve.candidateLine": (p) => `"${p.value}" — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(O número entre parênteses é quantos desses apoios são de confiança.)",
  "resolve.candidatesPrompt": () => "Toque em um botão abaixo para resolver com esse valor.",
  "resolve.allHeader": (p) => `${p.count} posições ainda em discrepância. Próxima: posição ${p.position} — valores reportados:`,
  "resolve.allDone": () =>
    "No momento não há nenhuma posição em discrepância. Isso não é o mesmo que verificado: depois de testar um passcode na tela de resgate do jogo, confirme-o com /verify <passcode> para finalizar e encerrar o evento.",

  "unresolve.usage": () => "Uso: /unresolve <posição>.",
  "unresolve.notResolved": (p) => `A posição ${p.position} não está resolvida.`,
  "unresolve.done": (p) => `Posição ${p.position} reaberta.`,

  "trust.usage": () => "Uso: /trust <@usuário>.",
  "trust.done": (p) => `${p.name} agora está marcado como de confiança.`,
  "troll.usage": () => "Uso: /troll <@usuário>.",
  "troll.done": (p) => `As contribuições de ${p.name} agora ficam excluídas deste evento.`,
  "untrust.usage": () => "Uso: /untrust <@usuário>.",
  "untrust.done": (p) => `A marca de confiança de ${p.name} foi removida.`,

  "kick.usage": () => "Uso: /kick <@usuário>.",
  "kick.done": (p) => `${p.name} foi removido do evento.`,
  "kick.notInEvent": (p) => `${p.name} não é participante deste evento agora.`,

  "promote.usage": () => "Uso: /promote <@usuário>.",
  "promote.cannotSelf": () => "Você já é o administrador deste evento.",
  "promote.notParticipant": (p) => `${p.name} não é participante deste evento agora.`,
  "promote.done": (p) => `${p.name} agora é o administrador deste evento. Você continua sendo participante.`,
  "promote.youAreNow": (p) => `Você agora é o administrador de "${p.name}". Envie /help para ver os comandos que já pode usar.`,

  "claim.cannotSelf": () => "Você já é o administrador deste evento.",
  "claim.notEligible": () => "Você não pode reivindicar o papel de administrador deste evento.",
  "claim.joinedQueue": () => "Você entrou na fila para assumir o papel de administrador caso o atual não responda.",
  "claim.alreadyQueued": () => "Você já está esperando a resposta do administrador.",
  "claim.adminRecentlyActive": (p) =>
    `O administrador esteve ativo nos últimos ${p.minutes} minutos, por isso ainda não pode reivindicar o papel. Tente de novo mais tarde.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant} quer assumir o papel de administrador de "${p.name}", já que você está inativo há um tempo. Quer manter o papel ou repassá-lo?`,
  "claim.keepButton": () => "Manter o papel",
  "claim.acceptButton": () => "Repassar o papel",
  "claim.opened": (p) =>
    `O administrador foi avisado e tem ${p.minutes} minutos para responder. Se não responder, execute /claim de novo depois desse prazo para forçar a transferência.`,
  "claim.kept": (p) => `Você manteve o papel de administrador de "${p.name}".`,
  "claim.handedOver": (p) => `Você repassou o papel de administrador de "${p.name}".`,
  "claim.handedOverTimeout": (p) =>
    `Como você não respondeu a tempo, o papel de administrador de "${p.name}" foi repassado automaticamente.`,
  "claim.becameAdmin": (p) =>
    `Você agora é o administrador de "${p.name}" após reivindicar o papel por inatividade. Envie /help para ver os comandos que já pode usar.`,
  "claim.alreadyResolved": () => "Esse pedido já foi resolvido.",

  "verify.usage": () => "Uso: /verify <passcode>. Cole o passcode exato que o jogo confirmou como correto ao resgatar.",
  "verify.matched": () => "Passcode confirmado — todas as posições foram resolvidas de acordo. Encerrando o evento…",
  "verify.stillUnresolved": (p) => `Resolva primeiro estas posições: ${p.positions}.`,
  "verify.finalMessage": (p) => `Passcode final de "${p.name}":`,
  "verify.closed": () => "Evento encerrado. O passcode final foi enviado a todos os participantes.",
  "verify.noMatch": () =>
    "Esse passcode não corresponde a nenhuma combinação dos valores atualmente reportados. Verifique o que você colou — também pode ser que falte algum candidato ainda não reportado.",
  "verify.ambiguous": () =>
    "Esse passcode corresponde a mais de uma combinação possível dos valores atualmente reportados, por isso não dá para saber automaticamente qual é a correta. Resolva algumas posições manualmente primeiro.",
  "verify.overwhelmed": () =>
    "Há possibilidades demais em aberto para verificar isso agora. Resolva algumas posições manualmente primeiro e tente /verify de novo.",

  "privacy.link": (p) => `O que guardo sobre você, quem pode ver e como apagar: ${p.url}`,
  "delete.confirm": () =>
    "Quer apagar seus dados? Vou tirar você do evento atual e apagar a conta, o nome de usuário, o idioma e o histórico. Se você o administra, outra pessoa assumirá a função, ou ele será encerrado se ninguém puder.\n\nOs valores que você reportou ficam, sem seu nome. Não é possível desfazer.\n\n⚠️ Durante 24 horas você não poderá me usar de novo: não poderá voltar a este evento nem entrar em outro, e não receberá o passcode. Durante esse tempo guardo apenas seu identificador do Telegram, para aplicar o bloqueio, e depois também o apago.",
  "delete.confirmYesButton": () => "Sim, apagar",
  "delete.confirmNoButton": () => "Cancelar",
  "delete.cancelled": () => "Cancelado: nada foi apagado.",
  "delete.done": () => "Pronto: seus dados foram apagados. Você poderá me usar de novo daqui a 24 horas, começando do zero.",
  "delete.blocked": (p) => `Você apagou seus dados e não pode me usar por enquanto. Poderá voltar daqui a ${p.hours} h, começando do zero.`,

  "events.none": () => "Você ainda não participou de nenhum evento.",
  "events.list": (p) => `Seus eventos:\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "ativo" : p.reason === "completed" ? "encerrado, concluído" : p.reason === "abandoned" ? "encerrado, abandonado" : "encerrado";
    if (p.isCurrent) status += ", atual";
    const suffix = p.isAdmin ? " — você é o administrador" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
};

const it: Catalog = {
  "common.genericError": () => "Si è verificato un errore. Riprova.",
  "usage.alert": (p) =>
    `Il bot ha usato il ${p.reads}% delle letture gratuite di oggi del database e il ${p.writes}% delle scritture. Al 100% smette di funzionare per tutti fino alle 00:00 UTC. Passare al piano a pagamento di Cloudflare di solito rimuove il limite in pochi minuti.`,
  "common.eventNotFound": () => "Nessun evento attivo trovato con questo codice.",
  "common.eventClosed": () => "Questo evento è chiuso.",

  "notice.unofficial": () => "Progetto non ufficiale dei fan",
  "notice.trademark": () =>
    "Ingress è un marchio di Niantic Spatial. Questo progetto non è affiliato a Niantic Spatial né approvato da essa.",
  "start.welcome": () =>
    "Benvenuto! Questo bot aiuta un gruppo di partecipanti a un Ingress First Saturday a costruire il passcode dell'evento in tempo reale.\n\n" +
    "Usa /join <codice> per unirti a un evento già creato da qualcun altro, oppure /newevent per crearne uno tu stesso. Invia /help per vedere tutti i comandi.",
  "help.text": () =>
    "Comandi:\n" +
    "/language <codice> - imposta la tua lingua (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <nome> [| <pattern>] - crea un evento\n" +
    "/sharetext [codice] [lingua] - ottiene un messaggio di invito da condividere (di default, il tuo evento attuale)\n" +
    "/join <codice> - unisciti a un evento\n" +
    "/leave - esci dall'evento attuale\n" +
    "/current - mostra l'evento attuale, chi lo amministra e il numero di partecipanti\n" +
    '"<posizione> <valore>" oppure /submit - segnala un valore\n' +
    '"<posizione>" da sola (senza valore) - rimuove la tua segnalazione a quella posizione\n' +
    "/status - mostra il passcode attuale\n" +
    "/photo [<posizione>] - ricevi la foto di un portale, o tutte\n" +
    "/resolve <posizione> [<valore|@utente>] - risolve un disaccordo, o elenca i valori segnalati come pulsanti (amministratore)\n" +
    "/resolve - ripercorre tutte le posizioni ancora in disaccordo, una alla volta (amministratore)\n" +
    "/unresolve <posizione> - riapre una posizione risolta (amministratore)\n" +
    "/trust, /troll, /untrust <@utente> - modera un partecipante (amministratore)\n" +
    "/kick <@utente> - espelle un partecipante (amministratore)\n" +
    "/promote <@utente> - cede il ruolo di amministratore a un altro partecipante (amministratore)\n" +
    "/claim - assume il ruolo di amministratore se quello attuale è inattivo da un po'\n" +
    "/verify <passcode> - conferma un passcode convalidato nel negozio, risolve tutte le posizioni a partire da esso e chiude l'evento (amministratore)\n" +
    "/events - elenca tutti gli eventi a cui hai partecipato, attuali o passati\n" +
    "/privacy - che cosa conserva il bot su di te\n" +
    "/delete - cancella i tuoi dati",

  "language.usage": () => "Uso: /language <codice>. Supportate: en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" non è una lingua supportata. Supportate: en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "La tua lingua ora è l'italiano.",

  "newevent.usage": (p) =>
    `Uso: /newevent <nome> oppure /newevent <nome> | <pattern>. Pattern predefinito: ${p.defaultPattern}. ` +
    `Il "|" separa il nome dal pattern, es.: /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "Quel pattern non è valido: può contenere solo X (lettera), 9 (cifra) e * (parola).",
  "newevent.confirmLeaveUnresolved": (p) =>
    `Sei attualmente in "${p.currentEventName}", che non è ancora stato verificato. Creare un nuovo evento lo lascerà indietro. Continuare?`,
  "newevent.confirmYesButton": () => "Sì, crealo",
  "newevent.confirmNoButton": () => "Annulla",
  "newevent.cancelled": () => "Annullato — nessun evento è stato creato.",
  "newevent.expired": () => "Questa richiesta non è più disponibile — invia di nuovo /newevent se vuoi ancora crearlo.",
  "newevent.confirmed": () => "Fatto — sto creando il tuo nuovo evento e lasciando quello precedente.",
  "newevent.created": (p) =>
    `Evento "${p.name}" creato. Codice di accesso: ${p.code}\nPattern: ${p.pattern}\n` +
    `Ti sei unito automaticamente e sei stato contrassegnato come affidabile. Segnala ciò che trovi come "<posizione> <valore>", es. "6 GLYPH".\n\n` +
    `Condividi (o inoltra) il messaggio qui sotto con il gruppo dell'evento, o con chiunque voglia aiutare a risolvere il passcode:`,

  "sharetext.text": (p) => `Unisciti alla staffetta del passcode di "${p.name}": apri il bot ${p.bot} e invia:`,
  "sharetext.tapToCopy": () =>
    "Tocca il comando qui sopra per copiarlo, poi tocca il nome del bot per aprire una conversazione con lui. Se è la prima volta, tocca prima Start; poi incolla il comando e invialo.",
  "sharetext.otherLanguages": () => "Lo vuoi in un'altra lingua?\nTocca qui sotto.",
  "sharetext.noCurrentEvent": () => "Non sei in nessun evento. Specifica un codice: /sharetext <codice> [lingua].",

  "join.usage": () => "Uso: /join <codice>.",
  "join.confirmSwitch": (p) => `Sei già in "${p.currentEventName}". Passare a "${p.newEventName}"?`,
  "join.confirmSwitchRevive": (p) =>
    `Sei già in "${p.currentEventName}". "${p.newEventName}" è chiuso senza amministratore — se cambi, lo riaprirai e ne diventerai l'amministratore. Continuare?`,
  "join.confirmYesButton": () => "Sì, cambia",
  "join.confirmNoButton": () => "Annulla",
  "join.switched": (p) => `Sei passato a "${p.name}".`,
  "join.joined": (p) => `Ti sei unito a "${p.name}". Segnala ciò che trovi come "<posizione> <valore>", es. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" era chiuso senza amministratore — lo hai riaperto e ora ne sei l'amministratore. Segnala ciò che trovi come "<posizione> <valore>", es. "6 GLYPH".`,
  "join.shareHint": () => "Vuoi aiutare a far conoscere l'evento? Esegui /sharetext per ottenere un messaggio di invito.",
  "join.alreadyInThisEvent": (p) => `Sei già in "${p.name}".`,
  "join.cancelled": (p) => `Annullato — sei ancora in "${p.name}".`,

  "leave.notInEvent": () => "Al momento non sei in nessun evento.",
  "leave.left": (p) => `Hai lasciato "${p.name}".`,
  "leave.leftPromoted": (p) => `Hai lasciato "${p.name}". Ora ${p.successor} ne è l'amministratore.`,
  "leave.autoPromoted": (p) =>
    `Ora sei l'amministratore di "${p.name}" — il precedente amministratore se n'è andato. Invia /help per vedere i comandi che ora puoi usare.`,
  "leave.closedAbandoned": (p) =>
    `Hai lasciato "${p.name}". Non è rimasto nessuno idoneo ad assumere il ruolo di amministratore, quindi è stato chiuso come incompiuto.`,
  "leave.anotherParticipant": () => "Un altro partecipante",

  "current.notInEvent": () => "Al momento non sei in nessun evento. Usa /join <codice> o /newevent per crearne uno.",
  "current.info": (p) =>
    `Evento attuale:\n` +
    `• Nome: ${p.name}\n` +
    `• Codice per unirsi: ${p.code}\n` +
    `• Pattern del passcode: ${p.pattern}\n` +
    `• Partecipanti: ${p.participantCount}\n` +
    `• Amministratore attuale: ${p.admin}`,
  "current.adminNoUsername": () => "(nessun @utente pubblico)",
  "current.you": () => " (tu)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} note`,
  "status.supportCount": (p) => `Supportato da ${p.count}`,
  "status.supportedBy": (p) => `Supportato da ${p.count} — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Ci sono troppe possibilità aperte al momento (${p.count}). Chiedi all'amministratore dell'evento di fare /resolve su alcune posizioni.`,
  "status.moreVariants": (p) =>
    `+${p.count} possibilità in più — chiedi all'amministratore dell'evento di fare /resolve su alcune posizioni.`,

  "slotType.letter": () => "una lettera",
  "slotType.digit": () => "una cifra",
  "slotType.word": () => "una parola",

  "common.notInEvent": () => "Non sei in nessun evento. Usa prima /join <codice>.",
  "common.notAdmin": () => "Solo l'amministratore dell'evento può farlo.",
  "common.userNotFound": () => "Impossibile trovare questo partecipante. Usa il suo @utente o il nome mostrato in /status.",
  "common.invalidPosition": (p) => `La posizione deve essere un numero tra 1 e ${p.max}.`,

  "submit.usage": () =>
    'Inviala come "<posizione> <valore>" (o /submit <posizione> <valore>) per segnalare un valore, ' +
    'oppure solo "<posizione>" senza valore per rimuovere la tua segnalazione a quella posizione.',
  "submit.recorded": (p) => `Registrato: posizione ${p.position} = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Aggiornato: la posizione ${p.position} ora è "${p.value}" (era "${p.previous}").`,
  "submit.selfRemoved": (p) => `Rimosso: il tuo valore "${p.value}" per la posizione ${p.position} non è più segnalato.`,
  "submit.nothingToRemove": (p) => `Non avevi segnalato nulla alla posizione ${p.position}.`,
  "submit.alreadyRecorded": (p) => `Già registrato: posizione ${p.position} = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `La posizione ${p.position} è già confermata come "${p.value}" dall'amministratore dell'evento. Comunque è stato annotato.`,
  "submit.confirmOtherConflict": (p) =>
    `La posizione ${p.position} ha già "${p.existing}" segnalato da qualcun altro. Vuoi registrare anche "${p.value}"?`,
  "submit.confirmTypeMismatch": (p) =>
    `La posizione ${p.position} si aspetta ${p.expected}, ma "${p.value}" non sembra esserlo. Registrarlo comunque?`,
  "submit.confirmYesButton": () => "Sì, registralo",
  "submit.confirmNoButton": () => "Scarta",
  "submit.cancelled": () => "Scartato — non è stato registrato nulla.",

  "photo.caption": (p) => `Posizione ${p.position}`,
  "photo.none": () =>
    "Questo evento non ha ancora foto dei portali. Chi lo amministra può aggiungerle inviandomi l'immagine che le mostra tutte.",
  "photos.adminOnly": () => "Solo chi amministra l'evento può inviare l'immagine con le foto dei portali.",
  "photos.notImage": () =>
    "Quel file non è un'immagine. Invia l'immagine con le foto dei portali come foto o come file immagine.",
  "photos.tooBig": () => "Quell'immagine è troppo grande: il limite è di 20 MB.",
  "photos.limitReached": () => "Hai raggiunto il limite di immagini per ora.",
  "photos.processing": () => "Ricevuta. Cerco le foto dei portali…",
  "photos.confirm": (p) =>
    `Ho trovato ${p.count} foto, una per posizione. Controlla che siano complete e nell'ordine giusto. Le condivido con tutti?`,
  "photos.mismatch": (p) =>
    `Ho trovato ${p.count} foto, ma il passcode ha ${p.expected} posizioni e non posso sapere quale sia quale. Vuoi condividere l'immagine intera?`,
  "photos.failed": () => "Non sono riuscito a ritagliare quell'immagine. Vuoi condividerla intera?",
  "photos.confirmButton": () => "Sì, condividile",
  "photos.wholeButton": () => "Condividi l'immagine intera",
  "photos.discardButton": () => "Scarta",
  "photos.shared": () =>
    "Foto condivise. Ora ognuno riceve la prima che gli serve, e la successiva dopo ogni segnalazione.",
  "photos.sharedWhole": () => "Immagine condivisa con tutti.",
  "photos.discarded": () => "Scartata: non è stato condiviso nulla.",
  "photos.alreadySettled": () => "Quell'immagine è già stata gestita.",
  "join.photoHint": () =>
    "Foto dei portali: invia /photo 5 per ricevere quella della posizione 5, o /photo per riceverle tutte. Dopo ogni segnalazione ti invierò la successiva.",
  "newevent.photoHint": () =>
    "Hai l'immagine con tutte le foto dei portali? Inoltrami il messaggio che la contiene, o inviami l'originale come file se ce l'hai. La ritaglierò e condividerò le foto con tutti.",

  "resolve.usage": () =>
    "Uso: /resolve <posizione> <valore>, /resolve <posizione> @utente, /resolve <posizione> per elencare i valori segnalati, oppure /resolve da solo per ripercorrere tutte le posizioni in disaccordo.",
  "resolve.userNoReport": (p) => `Quell'utente non ha segnalato nulla alla posizione ${p.position}.`,
  "resolve.done": (p) => `Posizione ${p.position} risolta come "${p.value}".`,
  "resolve.noCandidates": (p) => `Nessuno ha ancora segnalato nulla alla posizione ${p.position}.`,
  "resolve.candidatesHeader": (p) => `Posizione ${p.position} — valori segnalati:`,
  "resolve.candidateLine": (p) => `"${p.value}" — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(Il numero tra parentesi indica quanti di questi sostenitori sono affidabili.)",
  "resolve.candidatesPrompt": () => "Tocca un pulsante qui sotto per risolvere con quel valore.",
  "resolve.allHeader": (p) => `${p.count} posizioni ancora in disaccordo. Successiva: posizione ${p.position} — valori segnalati:`,
  "resolve.allDone": () =>
    "Al momento nessuna posizione è in disaccordo. Questo non equivale a verificato: dopo aver provato un passcode nella schermata di riscatto del gioco, confermalo con /verify <passcode> per finalizzare e chiudere l'evento.",

  "unresolve.usage": () => "Uso: /unresolve <posizione>.",
  "unresolve.notResolved": (p) => `La posizione ${p.position} non è risolta.`,
  "unresolve.done": (p) => `Posizione ${p.position} riaperta.`,

  "trust.usage": () => "Uso: /trust <@utente>.",
  "trust.done": (p) => `${p.name} ora è contrassegnato come affidabile.`,
  "troll.usage": () => "Uso: /troll <@utente>.",
  "troll.done": (p) => `I contributi di ${p.name} ora sono esclusi da questo evento.`,
  "untrust.usage": () => "Uso: /untrust <@utente>.",
  "untrust.done": (p) => `Il contrassegno di affidabilità di ${p.name} è stato rimosso.`,

  "kick.usage": () => "Uso: /kick <@utente>.",
  "kick.done": (p) => `${p.name} è stato rimosso dall'evento.`,
  "kick.notInEvent": (p) => `${p.name} al momento non è un partecipante di questo evento.`,

  "promote.usage": () => "Uso: /promote <@utente>.",
  "promote.cannotSelf": () => "Sei già l'amministratore di questo evento.",
  "promote.notParticipant": (p) => `${p.name} al momento non è un partecipante di questo evento.`,
  "promote.done": (p) => `${p.name} ora è l'amministratore di questo evento. Tu resti un partecipante.`,
  "promote.youAreNow": (p) => `Ora sei l'amministratore di "${p.name}". Invia /help per vedere i comandi che ora puoi usare.`,

  "claim.cannotSelf": () => "Sei già l'amministratore di questo evento.",
  "claim.notEligible": () => "Non sei idoneo a reclamare il ruolo di amministratore di questo evento.",
  "claim.joinedQueue": () => "Ti sei unito alla coda per assumere il ruolo di amministratore se quello attuale non risponde.",
  "claim.alreadyQueued": () => "Stai già aspettando la risposta dell'amministratore.",
  "claim.adminRecentlyActive": (p) =>
    `L'amministratore è stato attivo negli ultimi ${p.minutes} minuti, quindi non puoi ancora reclamare il ruolo. Riprova più tardi.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant} vuole assumere il ruolo di amministratore di "${p.name}", dato che non sei attivo da un po'. Vuoi mantenere il ruolo o cederlo?`,
  "claim.keepButton": () => "Mantieni il ruolo",
  "claim.acceptButton": () => "Cedi il ruolo",
  "claim.opened": (p) =>
    `L'amministratore è stato avvisato e ha ${p.minutes} minuti per rispondere. Se non lo fa, esegui di nuovo /claim trascorso quel tempo per forzare il passaggio.`,
  "claim.kept": (p) => `Hai mantenuto il ruolo di amministratore di "${p.name}".`,
  "claim.handedOver": (p) => `Hai ceduto il ruolo di amministratore di "${p.name}".`,
  "claim.handedOverTimeout": (p) =>
    `Poiché non hai risposto in tempo, il ruolo di amministratore di "${p.name}" è stato ceduto automaticamente.`,
  "claim.becameAdmin": (p) =>
    `Ora sei l'amministratore di "${p.name}" dopo aver reclamato il ruolo per inattività. Invia /help per vedere i comandi che ora puoi usare.`,
  "claim.alreadyResolved": () => "Questa richiesta è già stata risolta.",

  "verify.usage": () => "Uso: /verify <passcode>. Incolla il passcode esatto che il gioco ha confermato corretto al riscatto.",
  "verify.matched": () => "Passcode confermato — tutte le posizioni sono state risolte di conseguenza. Chiusura dell'evento…",
  "verify.stillUnresolved": (p) => `Risolvi prima queste posizioni: ${p.positions}.`,
  "verify.finalMessage": (p) => `Passcode finale di "${p.name}":`,
  "verify.closed": () => "Evento chiuso. Il passcode finale è stato inviato a tutti i partecipanti.",
  "verify.noMatch": () =>
    "Quel passcode non corrisponde a nessuna combinazione dei valori attualmente segnalati. Controlla cosa hai incollato — potrebbe anche mancare un candidato non ancora segnalato.",
  "verify.ambiguous": () =>
    "Quel passcode corrisponde a più di una combinazione possibile dei valori attualmente segnalati, quindi non si può sapere automaticamente quale sia quella corretta. Risolvi prima alcune posizioni manualmente.",
  "verify.overwhelmed": () =>
    "Ci sono troppe possibilità aperte per verificarlo ora. Risolvi prima alcune posizioni manualmente, poi riprova /verify.",

  "privacy.link": (p) => `Che cosa conservo su di te, chi può vederlo e come cancellarlo: ${p.url}`,
  "delete.confirm": () =>
    "Vuoi cancellare i tuoi dati? Ti toglierò dall'evento attuale e cancellerò l'account, il nome utente, la lingua e la cronologia. Se lo amministri, qualcun altro prenderà il ruolo, oppure verrà chiuso se nessuno può farlo.\n\nI valori che hai segnalato restano, senza il tuo nome. Non si può annullare.\n\n⚠️ Per 24 ore non potrai più usarmi: non potrai rientrare in questo evento né entrare in un altro, e non riceverai il passcode. In questo periodo conservo solo il tuo identificativo Telegram, per applicare il blocco, e poi cancello anche quello.",
  "delete.confirmYesButton": () => "Sì, cancellali",
  "delete.confirmNoButton": () => "Annulla",
  "delete.cancelled": () => "Annullato: non è stato cancellato nulla.",
  "delete.done": () => "Fatto: i tuoi dati sono stati cancellati. Potrai usarmi di nuovo tra 24 ore, ricominciando da zero.",
  "delete.blocked": (p) => `Hai cancellato i tuoi dati e per ora non puoi usarmi. Potrai tornare tra ${p.hours} h, ricominciando da zero.`,

  "events.none": () => "Non hai ancora partecipato a nessun evento.",
  "events.list": (p) => `I tuoi eventi:\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "attivo" : p.reason === "completed" ? "chiuso, completato" : p.reason === "abandoned" ? "chiuso, abbandonato" : "chiuso";
    if (p.isCurrent) status += ", attuale";
    const suffix = p.isAdmin ? " — ne sei l'amministratore" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
};

const de: Catalog = {
  "common.genericError": () => "Etwas ist schiefgelaufen. Bitte versuch es erneut.",
  "usage.alert": (p) =>
    `Der Bot hat heute ${p.reads} % der kostenlosen Datenbank-Lesezugriffe und ${p.writes} % der Schreibzugriffe verbraucht. Bei 100 % funktioniert er bis 00:00 UTC für niemanden mehr. Ein Wechsel zum kostenpflichtigen Cloudflare-Tarif hebt das Limit meist innerhalb weniger Minuten auf.`,
  "common.eventNotFound": () => "Kein aktives Event mit diesem Code gefunden.",
  "common.eventClosed": () => "Dieses Event ist geschlossen.",

  "notice.unofficial": () => "Inoffizielles Fanprojekt",
  "notice.trademark": () =>
    "Ingress ist eine Marke von Niantic Spatial. Dieses Projekt ist nicht mit Niantic Spatial verbunden und wird nicht von Niantic Spatial unterstützt.",
  "start.welcome": () =>
    "Willkommen! Dieser Bot hilft einer Gruppe von Ingress-First-Saturday-Teilnehmern, den Passcode des Events in Echtzeit gemeinsam zusammenzusetzen.\n\n" +
    "Nutze /join <Code>, um einem bereits erstellten Event beizutreten, oder /newevent, um selbst eines zu erstellen. Sende /help, um alle Befehle zu sehen.",
  "help.text": () =>
    "Befehle:\n" +
    "/language <Code> - legt deine Sprache fest (en, ca, es, fr, gl, eu, pt, it, de)\n" +
    "/newevent <Name> [| <Muster>] - erstellt ein Event\n" +
    "/sharetext [Code] [Sprache] - liefert einen Einladungstext zum Teilen (standardmäßig für dein aktuelles Event)\n" +
    "/join <Code> - einem Event beitreten\n" +
    "/leave - das aktuelle Event verlassen\n" +
    "/current - zeigt das aktuelle Event, wer es verwaltet und die Teilnehmerzahl\n" +
    '"<Position> <Wert>" oder /submit - einen Wert melden\n' +
    '"<Position>" allein (ohne Wert) - entfernt deine eigene Meldung an dieser Position\n' +
    "/status - zeigt den aktuellen Passcode\n" +
    "/photo [<Position>] - das Foto eines Portals erhalten, oder alle\n" +
    "/resolve <Position> [<Wert|@Nutzer>] - klärt eine Uneinigkeit, oder listet gemeldete Werte als Buttons auf (Administrator)\n" +
    "/resolve - geht alle Positionen mit Uneinigkeit einzeln durch (Administrator)\n" +
    "/unresolve <Position> - öffnet eine geklärte Position wieder (Administrator)\n" +
    "/trust, /troll, /untrust <@Nutzer> - moderiert einen Teilnehmer (Administrator)\n" +
    "/kick <@Nutzer> - entfernt einen Teilnehmer (Administrator)\n" +
    "/promote <@Nutzer> - überträgt die Administratorrolle an einen anderen Teilnehmer (Administrator)\n" +
    "/claim - übernimmt die Administratorrolle, wenn der aktuelle Administrator länger inaktiv war\n" +
    "/verify <passcode> - bestätigt einen im Shop validierten Passcode, klärt daraus alle Positionen und schließt das Event ab (Administrator)\n" +
    "/events - listet alle Events auf, an denen du teilgenommen hast, aktuelle und vergangene\n" +
    "/privacy - was der Bot über dich speichert\n" +
    "/delete - deine Daten löschen",

  "language.usage": () => "Verwendung: /language <Code>. Unterstützt: en, ca, es, fr, gl, eu, pt, it, de.",
  "language.invalid": (p) => `"${p.code}" ist keine unterstützte Sprache. Unterstützt: en, ca, es, fr, gl, eu, pt, it, de.`,
  "language.set": () => "Deine Sprache ist jetzt Deutsch.",

  "newevent.usage": (p) =>
    `Verwendung: /newevent <Name> oder /newevent <Name> | <Muster>. Standardmuster: ${p.defaultPattern}. ` +
    `Das "|" trennt den Namen vom Muster, z. B.: /newevent Barcelona 2026-08 | ${p.defaultPattern}`,
  "newevent.invalidPattern": () => "Dieses Muster ist ungültig: es darf nur X (Buchstabe), 9 (Ziffer) und * (Wort) enthalten.",
  "newevent.confirmLeaveUnresolved": (p) =>
    `Du bist gerade in "${p.currentEventName}", das noch nicht verifiziert wurde. Ein neues Event zu erstellen wird es zurücklassen. Fortfahren?`,
  "newevent.confirmYesButton": () => "Ja, erstellen",
  "newevent.confirmNoButton": () => "Abbrechen",
  "newevent.cancelled": () => "Abgebrochen — es wurde kein Event erstellt.",
  "newevent.expired": () => "Diese Anfrage ist nicht mehr verfügbar — sende /newevent erneut, wenn du es noch erstellen möchtest.",
  "newevent.confirmed": () => "Alles klar — dein neues Event wird erstellt, das vorherige verlassen.",
  "newevent.created": (p) =>
    `Event "${p.name}" erstellt. Beitrittscode: ${p.code}\nMuster: ${p.pattern}\n` +
    `Du wurdest automatisch beigetreten und als vertrauenswürdig markiert. Melde, was du findest, als "<Position> <Wert>", z. B. "6 GLYPH".\n\n` +
    `Teile (oder leite) die Nachricht unten mit der Event-Gruppe, oder mit allen, die beim Lösen des Passcodes helfen sollen:`,

  "sharetext.text": (p) => `Tritt der Passcode-Staffel von "${p.name}" bei: öffne den Bot ${p.bot} und sende:`,
  "sharetext.tapToCopy": () =>
    "Tippe auf den Befehl oben, um ihn zu kopieren, und dann auf den Namen des Bots, um eine Unterhaltung mit ihm zu öffnen. Falls es dein erstes Mal dort ist, tippe zuerst auf Start; füge dann den Befehl ein und sende ihn.",
  "sharetext.otherLanguages": () => "Möchtest du es in einer anderen Sprache?\nTippe unten.",
  "sharetext.noCurrentEvent": () => "Du bist in keinem Event. Gib einen Code an: /sharetext <Code> [Sprache].",

  "join.usage": () => "Verwendung: /join <Code>.",
  "join.confirmSwitch": (p) => `Du bist bereits in "${p.currentEventName}". Zu "${p.newEventName}" wechseln?`,
  "join.confirmSwitchRevive": (p) =>
    `Du bist bereits in "${p.currentEventName}". "${p.newEventName}" ist ohne Administrator geschlossen — wenn du wechselst, wirst du es wieder öffnen und sein Administrator werden. Fortfahren?`,
  "join.confirmYesButton": () => "Ja, wechseln",
  "join.confirmNoButton": () => "Abbrechen",
  "join.switched": (p) => `Zu "${p.name}" gewechselt.`,
  "join.joined": (p) => `"${p.name}" beigetreten. Melde, was du findest, als "<Position> <Wert>", z. B. "6 GLYPH".`,
  "join.revived": (p) =>
    `"${p.name}" war ohne Administrator geschlossen — du hast es wieder geöffnet und bist jetzt sein Administrator. Melde, was du findest, als "<Position> <Wert>", z. B. "6 GLYPH".`,
  "join.shareHint": () => "Möchtest du helfen, das Event bekannt zu machen? Nutze /sharetext für einen Einladungstext.",
  "join.alreadyInThisEvent": (p) => `Du bist bereits in "${p.name}".`,
  "join.cancelled": (p) => `Abgebrochen — du bist weiterhin in "${p.name}".`,

  "leave.notInEvent": () => "Du bist gerade in keinem Event.",
  "leave.left": (p) => `"${p.name}" verlassen.`,
  "leave.leftPromoted": (p) => `"${p.name}" verlassen. ${p.successor} ist jetzt der Administrator.`,
  "leave.autoPromoted": (p) =>
    `Du bist jetzt Administrator von "${p.name}" — der vorherige Administrator hat es verlassen. Sende /help, um die Befehle zu sehen, die du jetzt nutzen kannst.`,
  "leave.closedAbandoned": (p) =>
    `"${p.name}" verlassen. Niemand im Event war geeignet, die Administratorrolle zu übernehmen, daher wurde es als unvollendet geschlossen.`,
  "leave.anotherParticipant": () => "Ein anderer Teilnehmer",

  "current.notInEvent": () => "Du bist gerade in keinem Event. Nutze /join <Code> oder /newevent, um eines zu erstellen.",
  "current.info": (p) =>
    `Aktuelles Event:\n` +
    `• Name: ${p.name}\n` +
    `• Beitrittscode: ${p.code}\n` +
    `• Passcode-Muster: ${p.pattern}\n` +
    `• Teilnehmer: ${p.participantCount}\n` +
    `• Aktueller Administrator: ${p.admin}`,
  "current.adminNoUsername": () => "(kein öffentlicher @Nutzername)",
  "current.you": () => " (du)",

  "status.header": (p) => `${p.name} — ${p.known}/${p.total} bekannt`,
  "status.supportCount": (p) => `Unterstützt von ${p.count}`,
  "status.supportedBy": (p) => `Unterstützt von ${p.count} — ${p.names}`,
  "status.tooManyVariants": (p) =>
    `Gerade gibt es zu viele offene Möglichkeiten (${p.count}). Bitte den Administrator des Events, einige Positionen mit /resolve zu klären.`,
  "status.moreVariants": (p) =>
    `+${p.count} weitere Möglichkeiten — bitte den Administrator des Events, einige Positionen mit /resolve zu klären.`,

  "slotType.letter": () => "ein Buchstabe",
  "slotType.digit": () => "eine Ziffer",
  "slotType.word": () => "ein Wort",

  "common.notInEvent": () => "Du bist in keinem Event. Nutze zuerst /join <Code>.",
  "common.notAdmin": () => "Nur der Administrator des Events kann das tun.",
  "common.userNotFound": () => "Dieser Teilnehmer wurde nicht gefunden. Nutze seinen @Nutzernamen oder den in /status angezeigten Namen.",
  "common.invalidPosition": (p) => `Die Position muss eine Zahl zwischen 1 und ${p.max} sein.`,

  "submit.usage": () =>
    'Sende es als "<Position> <Wert>" (oder /submit <Position> <Wert>), um einen Wert zu melden, ' +
    'oder nur "<Position>" ohne Wert, um deine eigene Meldung dort zu entfernen.',
  "submit.recorded": (p) => `Erfasst: Position ${p.position} = "${p.value}".`,
  "submit.selfCorrected": (p) =>
    `Aktualisiert: Position ${p.position} ist jetzt "${p.value}" (war "${p.previous}").`,
  "submit.selfRemoved": (p) => `Entfernt: dein Wert "${p.value}" für Position ${p.position} ist nicht mehr gemeldet.`,
  "submit.nothingToRemove": (p) => `Du hattest an Position ${p.position} nichts gemeldet.`,
  "submit.alreadyRecorded": (p) => `Bereits erfasst: Position ${p.position} = "${p.value}".`,
  "submit.positionResolvedNotice": (p) =>
    `Position ${p.position} ist bereits vom Administrator des Events als "${p.value}" bestätigt. Trotzdem notiert.`,
  "submit.confirmOtherConflict": (p) =>
    `Für Position ${p.position} wurde bereits "${p.existing}" von jemand anderem gemeldet. Auch "${p.value}" erfassen?`,
  "submit.confirmTypeMismatch": (p) =>
    `Position ${p.position} erwartet ${p.expected}, aber "${p.value}" sieht nicht danach aus. Trotzdem erfassen?`,
  "submit.confirmYesButton": () => "Ja, erfassen",
  "submit.confirmNoButton": () => "Verwerfen",
  "submit.cancelled": () => "Verworfen — nichts wurde erfasst.",

  "photo.caption": (p) => `Position ${p.position}`,
  "photo.none": () =>
    "Für dieses Event gibt es noch keine Portalfotos. Der Administrator kann sie hinzufügen, indem er mir das Bild schickt, auf dem alle zu sehen sind.",
  "photos.adminOnly": () => "Nur der Administrator des Events kann das Bild mit den Portalfotos senden.",
  "photos.notImage": () => "Diese Datei ist kein Bild. Sende das Bild mit den Portalfotos als Foto oder als Bilddatei.",
  "photos.tooBig": () => "Dieses Bild ist zu groß: Das Limit liegt bei 20 MB.",
  "photos.limitReached": () => "Du hast das Bilderlimit vorerst erreicht.",
  "photos.processing": () => "Erhalten. Ich suche die Portalfotos…",
  "photos.confirm": (p) =>
    `Ich habe ${p.count} Fotos gefunden, eines pro Position. Prüfe, ob sie vollständig und in der richtigen Reihenfolge sind. Mit allen teilen?`,
  "photos.mismatch": (p) =>
    `Ich habe ${p.count} Fotos gefunden, aber der Passcode hat ${p.expected} Positionen, daher kann ich sie nicht zuordnen. Stattdessen das ganze Bild teilen?`,
  "photos.failed": () => "Ich konnte dieses Bild nicht zuschneiden. Stattdessen ganz teilen?",
  "photos.confirmButton": () => "Ja, teilen",
  "photos.wholeButton": () => "Ganzes Bild teilen",
  "photos.discardButton": () => "Verwerfen",
  "photos.shared": () =>
    "Fotos geteilt. Alle erhalten jetzt das erste, das sie brauchen, und nach jeder Meldung das nächste.",
  "photos.sharedWhole": () => "Bild mit allen geteilt.",
  "photos.discarded": () => "Verworfen: Es wurde nichts geteilt.",
  "photos.alreadySettled": () => "Dieses Bild wurde bereits bearbeitet.",
  "join.photoHint": () =>
    "Portalfotos: Sende /photo 5 für das Foto von Position 5 oder /photo für alle. Nach jeder Meldung schicke ich dir das nächste.",
  "newevent.photoHint": () =>
    "Hast du das Bild mit allen Portalfotos? Leite mir die Nachricht mit dem Bild weiter, oder schick mir das Original als Datei, falls du es hast. Ich schneide es zu und teile die Fotos mit allen.",

  "resolve.usage": () =>
    "Verwendung: /resolve <Position> <Wert>, /resolve <Position> @Nutzer, /resolve <Position> um gemeldete Werte aufzulisten, oder /resolve allein, um alle Positionen mit Uneinigkeit durchzugehen.",
  "resolve.userNoReport": (p) => `Dieser Nutzer hat an Position ${p.position} nichts gemeldet.`,
  "resolve.done": (p) => `Position ${p.position} auf "${p.value}" geklärt.`,
  "resolve.noCandidates": (p) => `Bisher hat niemand etwas an Position ${p.position} gemeldet.`,
  "resolve.candidatesHeader": (p) => `Position ${p.position} — gemeldete Werte:`,
  "resolve.candidateLine": (p) => `"${p.value}" — ${p.count}${p.trustedCount ? ` (${p.trustedCount})` : ""}`,
  "resolve.trustedLegend": () => "(Die Zahl in Klammern zeigt, wie viele dieser Unterstützer vertrauenswürdig sind.)",
  "resolve.candidatesPrompt": () => "Tippe unten auf einen Button, um mit diesem Wert zu klären.",
  "resolve.allHeader": (p) => `${p.count} Positionen noch uneinig. Nächste: Position ${p.position} — gemeldete Werte:`,
  "resolve.allDone": () =>
    "Aktuell ist keine Position uneinig. Das ist nicht dasselbe wie verifiziert: sobald du einen Passcode am Einlöse-Bildschirm des Spiels getestet hast, bestätige ihn mit /verify <passcode>, um das Event abzuschließen und zu schließen.",

  "unresolve.usage": () => "Verwendung: /unresolve <Position>.",
  "unresolve.notResolved": (p) => `Position ${p.position} ist nicht geklärt.`,
  "unresolve.done": (p) => `Position ${p.position} wieder geöffnet.`,

  "trust.usage": () => "Verwendung: /trust <@Nutzer>.",
  "trust.done": (p) => `${p.name} ist jetzt als vertrauenswürdig markiert.`,
  "troll.usage": () => "Verwendung: /troll <@Nutzer>.",
  "troll.done": (p) => `Die Beiträge von ${p.name} sind jetzt von diesem Event ausgeschlossen.`,
  "untrust.usage": () => "Verwendung: /untrust <@Nutzer>.",
  "untrust.done": (p) => `Die Vertrauensmarkierung von ${p.name} wurde entfernt.`,

  "kick.usage": () => "Verwendung: /kick <@Nutzer>.",
  "kick.done": (p) => `${p.name} wurde aus dem Event entfernt.`,
  "kick.notInEvent": (p) => `${p.name} ist derzeit kein Teilnehmer dieses Events.`,

  "promote.usage": () => "Verwendung: /promote <@Nutzer>.",
  "promote.cannotSelf": () => "Du bist bereits Administrator dieses Events.",
  "promote.notParticipant": (p) => `${p.name} ist derzeit kein Teilnehmer dieses Events.`,
  "promote.done": (p) => `${p.name} ist jetzt Administrator dieses Events. Du bleibst Teilnehmer.`,
  "promote.youAreNow": (p) => `Du bist jetzt Administrator von "${p.name}". Sende /help, um die Befehle zu sehen, die du jetzt nutzen kannst.`,

  "claim.cannotSelf": () => "Du bist bereits Administrator dieses Events.",
  "claim.notEligible": () => "Du bist nicht berechtigt, die Administratorrolle dieses Events zu beanspruchen.",
  "claim.joinedQueue": () => "Du bist der Warteschlange beigetreten, um die Administratorrolle zu übernehmen, falls der aktuelle Administrator nicht reagiert.",
  "claim.alreadyQueued": () => "Du wartest bereits auf die Antwort des Administrators.",
  "claim.adminRecentlyActive": (p) =>
    `Der Administrator war in den letzten ${p.minutes} Minuten aktiv, daher kannst du die Rolle noch nicht beanspruchen. Versuch es später erneut.`,
  "claim.notifyAdmin": (p) =>
    `${p.claimant} möchte die Administratorrolle von "${p.name}" übernehmen, da du länger nicht aktiv warst. Möchtest du die Rolle behalten oder abgeben?`,
  "claim.keepButton": () => "Rolle behalten",
  "claim.acceptButton": () => "Rolle abgeben",
  "claim.opened": (p) =>
    `Der Administrator wurde benachrichtigt und hat ${p.minutes} Minuten Zeit zu antworten. Falls nicht, führe /claim nach Ablauf dieser Zeit erneut aus, um die Übergabe zu erzwingen.`,
  "claim.kept": (p) => `Du hast die Administratorrolle von "${p.name}" behalten.`,
  "claim.handedOver": (p) => `Du hast die Administratorrolle von "${p.name}" abgegeben.`,
  "claim.handedOverTimeout": (p) =>
    `Da du nicht rechtzeitig geantwortet hast, wurde die Administratorrolle von "${p.name}" automatisch übergeben.`,
  "claim.becameAdmin": (p) =>
    `Du bist jetzt Administrator von "${p.name}", nachdem du die Rolle wegen Inaktivität beansprucht hast. Sende /help, um die Befehle zu sehen, die du jetzt nutzen kannst.`,
  "claim.alreadyResolved": () => "Diese Anfrage wurde bereits geklärt.",

  "verify.usage": () => "Verwendung: /verify <passcode>. Füge genau den Passcode ein, den das Spiel beim Einlösen als korrekt bestätigt hat.",
  "verify.matched": () => "Passcode bestätigt — alle Positionen wurden entsprechend geklärt. Event wird geschlossen…",
  "verify.stillUnresolved": (p) => `Klär zuerst diese Positionen: ${p.positions}.`,
  "verify.finalMessage": (p) => `Finaler Passcode für "${p.name}":`,
  "verify.closed": () => "Event geschlossen. Der finale Passcode wurde an alle Teilnehmer gesendet.",
  "verify.noMatch": () =>
    "Dieser Passcode stimmt mit keiner Kombination der aktuell gemeldeten Werte überein. Prüfe, was du eingefügt hast — es könnte auch ein noch nicht gemeldeter Kandidat fehlen.",
  "verify.ambiguous": () =>
    "Dieser Passcode stimmt mit mehr als einer möglichen Kombination der aktuell gemeldeten Werte überein, daher lässt sich nicht automatisch feststellen, welche richtig ist. Klär zuerst manuell einige Positionen.",
  "verify.overwhelmed": () =>
    "Es gibt gerade zu viele offene Möglichkeiten, um das zu prüfen. Klär zuerst manuell einige Positionen und versuch /verify erneut.",

  "privacy.link": (p) => `Was ich über dich speichere, wer es sehen kann und wie du es löschst: ${p.url}`,
  "delete.confirm": () =>
    "Deine Daten löschen? Ich nehme dich aus dem aktuellen Event und lösche dein Konto, deinen Benutzernamen, deine Sprache und deinen Verlauf. Wenn du es verwaltest, übernimmt jemand anderes, oder es wird geschlossen, falls niemand übernehmen kann.\n\nDie von dir gemeldeten Werte bleiben, ohne deinen Namen. Das lässt sich nicht rückgängig machen.\n\n⚠️ Du kannst mich danach 24 Stunden lang nicht nutzen: Du kannst weder diesem noch einem anderen Event beitreten und erhältst den Passcode nicht. In dieser Zeit behalte ich nur deine Telegram-ID, um die Sperre anzuwenden, und lösche sie dann ebenfalls.",
  "delete.confirmYesButton": () => "Ja, löschen",
  "delete.confirmNoButton": () => "Abbrechen",
  "delete.cancelled": () => "Abgebrochen: Es wurde nichts gelöscht.",
  "delete.done": () => "Erledigt: Deine Daten wurden gelöscht. In 24 Stunden kannst du mich wieder nutzen und fängst von vorn an.",
  "delete.blocked": (p) => `Du hast deine Daten gelöscht und kannst mich deshalb gerade nicht nutzen. In ${p.hours} Std. kannst du zurückkommen und fängst von vorn an.`,

  "events.none": () => "Du hast noch an keinem Event teilgenommen.",
  "events.list": (p) => `Deine Events:\n${p.items}`,
  "events.itemLine": (p) => {
    let status =
      p.status === "active" ? "aktiv" : p.reason === "completed" ? "geschlossen, abgeschlossen" : p.reason === "abandoned" ? "geschlossen, aufgegeben" : "geschlossen";
    if (p.isCurrent) status += ", aktuell";
    const suffix = p.isAdmin ? " — du bist der Administrator" : "";
    return `• ${p.name} — ${p.code} (${status})${suffix}`;
  },
};

export const catalogs = { en, ca, es, fr, gl, eu, pt, it, de } satisfies Record<string, Catalog>;
