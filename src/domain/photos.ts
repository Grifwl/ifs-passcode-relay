/** How many images can be uploaded for one event, counting discarded ones. */
export const MAX_UPLOADS_PER_EVENT = 5;

/** How many images one user can upload in 24 hours, across events. */
export const MAX_UPLOADS_PER_USER_PER_DAY = 10;

/** Largest file a bot can download from Telegram. */
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

/**
 * Most photos `/photo` sends at once, so that a very long pattern can't
 * exceed the 50 external requests a Worker invocation may make.
 */
export const MAX_PHOTOS_PER_REQUEST = 40;

/**
 * The position whose photo a participant should receive next: the first
 * one after `after` that they haven't reported, continuing from the
 * beginning once past the last. Returns null when they have reported
 * them all. Use 0 as `after` to start from the first position.
 */
export function nextPhotoPosition(total: number, reported: ReadonlySet<number>, after: number): number | null {
  for (let step = 0; step < total; step++) {
    const position = ((after + step) % total) + 1;
    if (!reported.has(position)) return position;
  }
  return null;
}
