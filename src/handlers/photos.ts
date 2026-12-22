import type { Context } from "grammy";
import { InlineKeyboard } from "grammy";
import type { Env } from "../env.js";
import { getEventById } from "../db/events.js";
import { getParticipant } from "../db/participants.js";
import {
  countUploads,
  createUpload,
  getUpload,
  savePhotos,
  settleUpload,
  type PhotoFileKind,
} from "../db/photos.js";
import { parsePattern } from "../domain/pattern.js";
import { MAX_IMAGE_BYTES, MAX_UPLOADS_PER_EVENT, MAX_UPLOADS_PER_USER_PER_DAY } from "../domain/photos.js";
import type { Rectangle } from "../domain/photoDetection.js";
import { t } from "../i18n/index.js";
import { announcePhotos, sendRequestedPhotos, uploadPhotos } from "../services/photos.js";
import { compressSheet, cutPhotos, findPhotos } from "../services/photoSheet.js";
import { ensureUser } from "../session.js";

const CALLBACK_PATTERN = /^photos:(cut|whole|discarded):(\d+)$/;

/** `/photo [position]`: sends the photo of one position again, or all of them. */
export async function handlePhoto(ctx: Context, env: Env): Promise<void> {
  const user = await ensureUser(env.DB, ctx.from!.id, ctx.from!.language_code, ctx.from!.username);
  const participant = await getParticipant(env.DB, user.userId);
  const event = participant ? await getEventById(env.DB, participant.eventId) : null;
  if (!event) {
    await ctx.reply(t(user.language, "common.notInEvent"));
    return;
  }

  const arg = String(ctx.match ?? "").trim();
  const max = parsePattern(event.pattern).length;
  const position = arg ? Number(arg) : null;
  if (position !== null && (!Number.isInteger(position) || position < 1 || position > max)) {
    await ctx.reply(t(user.language, "common.invalidPosition", { max }));
    return;
  }

  if (!(await sendRequestedPhotos(ctx.api, env.DB, event, ctx.chat!.id, user.language, position))) {
    await ctx.reply(t(user.language, "photo.none"));
  }
}

/**
 * Downloads a file someone sent to the bot. Errors are replaced by plain
 * ones because Telegram's download address contains the bot token, which
 * must never reach the logs.
 */
async function downloadFile(ctx: Context, env: Env, fileId: string): Promise<ArrayBuffer> {
  const file = await ctx.api.getFile(fileId);
  const response = await fetch(`https://api.telegram.org/file/bot${env.BOT_TOKEN}/${file.file_path}`).catch(() => null);
  if (!response?.ok) throw new Error(`Downloading an image from Telegram failed (${response?.status ?? "no response"})`);
  return response.arrayBuffer();
}

/**
 * Handles an image sent to the bot: the sheet with every portal photo.
 * Only the event's administrator can provide it. The photos are cut out
 * and shown back to them, and nobody else receives anything until they
 * confirm.
 *
 * If the number of photos found isn't the number of positions, or the
 * image can't be processed at all (including when the monthly Cloudflare
 * Images quota is used up), it can still be shared whole.
 */
export async function handlePhotoSheet(ctx: Context, env: Env): Promise<void> {
  const user = await ensureUser(env.DB, ctx.from!.id, ctx.from!.language_code, ctx.from!.username);
  const lang = user.language;
  const participant = await getParticipant(env.DB, user.userId);
  const event = participant ? await getEventById(env.DB, participant.eventId) : null;
  if (!event) {
    await ctx.reply(t(lang, "common.notInEvent"));
    return;
  }
  if (event.status !== "active") {
    await ctx.reply(t(lang, "common.eventClosed"));
    return;
  }
  if (event.adminUserId !== user.userId) {
    await ctx.reply(t(lang, "photos.adminOnly"));
    return;
  }

  const document = ctx.message?.document;
  // Telegram lists a photo's sizes from smallest to largest.
  const file = document ?? ctx.message?.photo?.at(-1);
  if (!file || (document && !document.mime_type?.startsWith("image/"))) {
    await ctx.reply(t(lang, "photos.notImage"));
    return;
  }
  if ((file.file_size ?? 0) > MAX_IMAGE_BYTES) {
    await ctx.reply(t(lang, "photos.tooBig"));
    return;
  }

  // The bot is public and every upload uses up part of a monthly quota
  // shared by all events.
  const uploads = await countUploads(env.DB, event.id, user.userId);
  if (uploads.forEvent >= MAX_UPLOADS_PER_EVENT || uploads.byUser >= MAX_UPLOADS_PER_USER_PER_DAY) {
    await ctx.reply(t(lang, "photos.limitReached"));
    return;
  }
  const fileKind: PhotoFileKind = document ? "document" : "photo";
  const uploadId = await createUpload(env.DB, { eventId: event.id, userId: user.userId, fileId: file.file_id, fileKind });
  await ctx.reply(t(lang, "photos.processing"));

  const expected = parsePattern(event.pattern).length;
  const discard = t(lang, "photos.discardButton");
  let found: Rectangle[] | null = null;
  let photos: Uint8Array[] | null = null;
  try {
    const sheet = await compressSheet(env.IMAGES, await downloadFile(ctx, env, file.file_id));
    found = await findPhotos(env.IMAGES, sheet);
    if (found.length === expected) photos = await cutPhotos(env.IMAGES, sheet, found);
  } catch (err) {
    console.error(`Cutting up an image failed: ${err instanceof Error ? err.message : String(err)}`);
  }

  if (!photos) {
    const mismatch = found !== null && found.length !== expected;
    await ctx.reply(
      mismatch ? t(lang, "photos.mismatch", { count: found!.length, expected }) : t(lang, "photos.failed"),
      {
        reply_markup: new InlineKeyboard()
          .text(t(lang, "photos.wholeButton"), `photos:whole:${uploadId}`)
          .text(discard, `photos:discarded:${uploadId}`),
      }
    );
    return;
  }

  await savePhotos(env.DB, uploadId, await uploadPhotos(ctx.api, ctx.chat!.id, lang, photos));
  await ctx.reply(t(lang, "photos.confirm", { count: photos.length }), {
    reply_markup: new InlineKeyboard()
      .text(t(lang, "photos.confirmButton"), `photos:cut:${uploadId}`)
      .text(discard, `photos:discarded:${uploadId}`),
  });
}

/** Handles the administrator's decision on an uploaded image: share it, cut or whole, or discard it. */
export async function handlePhotosCallback(ctx: Context, env: Env): Promise<void> {
  const match = CALLBACK_PATTERN.exec(ctx.callbackQuery?.data ?? "");
  if (!match) {
    await ctx.answerCallbackQuery();
    return;
  }
  const status = match[1] as "cut" | "whole" | "discarded";
  const user = await ensureUser(env.DB, ctx.from!.id, ctx.from!.language_code, ctx.from!.username);
  const upload = await getUpload(env.DB, Number(match[2]));
  const event = upload ? await getEventById(env.DB, upload.eventId) : null;

  // The role may have changed hands since the button was sent.
  if (!upload || !event || event.adminUserId !== user.userId) {
    await ctx.answerCallbackQuery({ text: t(user.language, "common.notAdmin"), show_alert: true });
    return;
  }
  await ctx.answerCallbackQuery();
  if (event.status !== "active") {
    await ctx.editMessageText(t(user.language, "common.eventClosed"));
    return;
  }
  if (!(await settleUpload(env.DB, upload.id, status))) {
    await ctx.editMessageText(t(user.language, "photos.alreadySettled"));
    return;
  }

  if (status === "discarded") {
    await ctx.editMessageText(t(user.language, "photos.discarded"));
    return;
  }
  await ctx.editMessageText(t(user.language, status === "cut" ? "photos.shared" : "photos.sharedWhole"));
  await announcePhotos(ctx.api, env.DB, event, { ...upload, status });
}
