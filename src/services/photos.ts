import { InputFile, InputMediaBuilder, type Api } from "grammy";
import { getReportedPositions } from "../db/passcode.js";
import { getPhotos, getSharedUpload, type PhotoUpload } from "../db/photos.js";
import { MAX_PHOTOS_PER_REQUEST, nextPhotoPosition } from "../domain/photos.js";
import type { IfsEvent } from "../domain/types.js";
import { t, type SupportedLanguage } from "../i18n/index.js";
import { forEachRecipient } from "./broadcast.js";

/** Telegram accepts between 2 and 10 photos per album. */
const MAX_ALBUM_SIZE = 10;

/** Sends the photo of one position, labelled with its number. */
function sendPhoto(api: Api, chatId: number, lang: SupportedLanguage, position: number, fileId: string) {
  return api.sendPhoto(chatId, fileId, { caption: t(lang, "photo.caption", { position }) });
}

/** Sends an image that couldn't be cut up, the same way it was received. */
function sendWhole(api: Api, chatId: number, upload: PhotoUpload) {
  return upload.fileKind === "photo" ? api.sendPhoto(chatId, upload.fileId) : api.sendDocument(chatId, upload.fileId);
}

/**
 * Uploads newly cut photos to a chat as numbered albums, for the
 * administrator to check, and returns Telegram's file ids for them in the
 * same order. Those ids are what lets the photos be sent to everyone else
 * without uploading them again.
 */
export async function uploadPhotos(
  api: Api,
  chatId: number,
  lang: SupportedLanguage,
  photos: Uint8Array[]
): Promise<string[]> {
  const media = photos.map((bytes, i) =>
    InputMediaBuilder.photo(new InputFile(bytes, `${i + 1}.jpg`), {
      caption: t(lang, "photo.caption", { position: i + 1 }),
    })
  );

  const fileIds: string[] = [];
  const albums = Math.ceil(media.length / MAX_ALBUM_SIZE);
  for (let album = 0; album < albums; album++) {
    // Split evenly, so that 11 photos make 6 + 5 rather than 10 + 1,
    // which Telegram would reject.
    const part = media.slice(
      Math.ceil((album * media.length) / albums),
      Math.ceil(((album + 1) * media.length) / albums)
    );
    const messages =
      part.length === 1
        ? [await api.sendPhoto(chatId, part[0]!.media, { caption: part[0]!.caption })]
        : await api.sendMediaGroup(chatId, part);
    for (const message of messages) {
      if (!("photo" in message) || !message.photo) throw new Error("Telegram returned a message without a photo");
      // The last size is the largest one.
      fileIds.push(message.photo.at(-1)!.file_id);
    }
  }
  return fileIds;
}

/**
 * Sends a participant the photo of the next position they haven't
 * reported, counting from `after` (see `nextPhotoPosition`). Does nothing
 * if the event has no cut photos or there are none left.
 *
 * Meant to follow an action that has already succeeded, so a failure is
 * only logged: the participant can always ask for the photo with
 * `/photo`.
 */
export async function sendNextPhoto(
  api: Api,
  db: D1Database,
  event: IfsEvent,
  recipient: { userId: number; chatId: number; lang: SupportedLanguage },
  after: number
): Promise<void> {
  try {
    const upload = await getSharedUpload(db, event.id);
    if (upload?.status !== "cut") return;
    const [photos, reported] = await Promise.all([
      getPhotos(db, upload.id),
      getReportedPositions(db, event.id, recipient.userId),
    ]);
    const position = nextPhotoPosition(photos.size, reported.get(recipient.userId) ?? new Set(), after);
    if (position !== null) await sendPhoto(api, recipient.chatId, recipient.lang, position, photos.get(position)!);
  } catch (err) {
    console.error(`Sending the next photo failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}

/**
 * Tells everyone in an event that its photos are available: each
 * participant gets the first one they haven't reported, or the whole
 * image if that is what was shared.
 */
export async function announcePhotos(api: Api, db: D1Database, event: IfsEvent, upload: PhotoUpload): Promise<void> {
  if (upload.status === "whole") {
    await forEachRecipient(db, event, (participant) => sendWhole(api, participant.chatId, upload));
    return;
  }

  // Read once for everyone rather than per participant (see CLAUDE.md
  // "Database usage").
  const [photos, reported] = await Promise.all([getPhotos(db, upload.id), getReportedPositions(db, event.id)]);
  await forEachRecipient(db, event, async (participant, lang) => {
    const position = nextPhotoPosition(photos.size, reported.get(participant.userId) ?? new Set(), 0);
    if (position !== null) await sendPhoto(api, participant.chatId, lang, position, photos.get(position)!);
  });
}

/**
 * Sends the photos a participant asked for: a single position's, or all
 * of them as separate messages. An event whose image was shared whole
 * always answers with that image. Returns false if the event has no
 * photos.
 */
export async function sendRequestedPhotos(
  api: Api,
  db: D1Database,
  event: IfsEvent,
  chatId: number,
  lang: SupportedLanguage,
  position: number | null
): Promise<boolean> {
  const upload = await getSharedUpload(db, event.id);
  if (!upload) return false;
  if (upload.status === "whole") {
    await sendWhole(api, chatId, upload);
    return true;
  }

  const photos = await getPhotos(db, upload.id);
  const wanted = position === null ? [...photos.keys()].slice(0, MAX_PHOTOS_PER_REQUEST) : [position];
  for (const p of wanted) await sendPhoto(api, chatId, lang, p, photos.get(p)!);
  return true;
}
