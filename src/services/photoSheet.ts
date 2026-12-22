import { detectPhotos, scaleRectangle, type Rectangle } from "../domain/photoDetection.js";
import { decodePng } from "../domain/png.js";

/** Width of the thumbnail the photos are searched on. Wider ones take more CPU time without finding them better. */
const THUMBNAIL_WIDTH = 240;

/** The longest side of a cut photo, in pixels: small ones are enlarged so that Telegram doesn't show them tiny. */
const MIN_PHOTO_SIDE = 800;
const MAX_PHOTO_SIDE = 1280;

/** A Worker can only have six connections open at a time. */
const MAX_PARALLEL_CROPS = 6;

/** Opens a new stream over the same bytes; Cloudflare Images consumes one per operation. */
function open(image: ArrayBuffer): ReadableStream<Uint8Array> {
  return new Blob([image]).stream() as ReadableStream<Uint8Array>;
}

/** Sheets larger than this, in bytes, are compressed before anything else. Those Telegram has already compressed are smaller. */
const MAX_SHEET_BYTES = 500_000;

/**
 * Compresses a large sheet as a JPEG of the same dimensions; smaller ones
 * are returned as they are.
 *
 * The whole sheet is sent to Cloudflare Images once per photo, and most
 * of the CPU time of cutting it up goes into that, so its size matters
 * more than the additional operation.
 */
export async function compressSheet(images: ImagesBinding, sheet: ArrayBuffer): Promise<ArrayBuffer> {
  if (sheet.byteLength <= MAX_SHEET_BYTES) return sheet;
  const result = await images.input(open(sheet)).output({ format: "image/jpeg", quality: 90 });
  return result.response().arrayBuffer();
}

/**
 * Finds the portal photos on a sheet, as rectangles of the original
 * image in position order. The heavy work (decoding and scaling down the
 * large image) is done by Cloudflare Images rather than by the Worker,
 * which has only 10 ms of CPU time on the free plan.
 *
 * @throws if the file isn't an image, or Cloudflare Images can't process it.
 */
export async function findPhotos(images: ImagesBinding, sheet: ArrayBuffer): Promise<Rectangle[]> {
  const info = await images.info(open(sheet));
  if (!("width" in info)) throw new Error("The image has no pixel dimensions");

  const thumbnail = await images
    .input(open(sheet))
    .transform({ width: THUMBNAIL_WIDTH })
    .output({ format: "image/png" });
  const pixels = await decodePng(new Uint8Array(await thumbnail.response().arrayBuffer()));
  return detectPhotos(pixels).map((rect) => scaleRectangle(rect, pixels, info));
}

/** Cuts the given rectangles out of a sheet, as JPEG files in the same order. */
export async function cutPhotos(images: ImagesBinding, sheet: ArrayBuffer, rects: Rectangle[]): Promise<Uint8Array[]> {
  const cut = async (rect: Rectangle): Promise<Uint8Array> => {
    const side = Math.min(MAX_PHOTO_SIDE, Math.max(MIN_PHOTO_SIDE, rect.width, rect.height));
    const result = await images
      .input(open(sheet))
      .transform({ trim: { ...rect }, width: side, height: side, fit: "contain" })
      .output({ format: "image/jpeg", quality: 85 });
    return new Uint8Array(await result.response().arrayBuffer());
  };

  const photos: Uint8Array[] = [];
  for (let i = 0; i < rects.length; i += MAX_PARALLEL_CROPS) {
    photos.push(...(await Promise.all(rects.slice(i, i + MAX_PARALLEL_CROPS).map(cut))));
  }
  return photos;
}
