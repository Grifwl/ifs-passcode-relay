import type { RgbImage } from "./photoDetection.js";

/** Bytes per pixel for each supported PNG color type: gray, RGB, palette, gray + alpha and RGBA. */
const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

/**
 * Decodes an 8-bit, non-interlaced PNG into RGB pixels, ignoring any
 * transparency. That covers what Cloudflare Images produces, which is the
 * only source of the images decoded here: it has no raw pixel output, and
 * PNG is by far the cheapest of its formats to decode.
 *
 * @throws if the data isn't a PNG of a supported kind.
 */
export async function decodePng(file: Uint8Array): Promise<RgbImage> {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  if (file.length < 33 || view.getUint32(0) !== 0x89504e47) throw new Error("Not a PNG image");

  const width = view.getUint32(16);
  const height = view.getUint32(20);
  const colorType = file[25]!;
  const channels = CHANNELS[colorType];
  if (file[24] !== 8 || channels === undefined || file[28] !== 0) throw new Error("Unsupported kind of PNG image");

  const compressed: Uint8Array[] = [];
  let palette = new Uint8Array();
  for (let offset = 8; offset + 8 <= file.length; ) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(...file.subarray(offset + 4, offset + 8));
    const chunk = file.subarray(offset + 8, offset + 8 + length);
    if (type === "IDAT") compressed.push(chunk);
    if (type === "PLTE") palette = new Uint8Array(chunk);
    offset += 12 + length;
  }

  const inflated = new Blob(compressed).stream().pipeThrough(new DecompressionStream("deflate"));
  const raw = new Uint8Array(await new Response(inflated).arrayBuffer());
  const stride = width * channels;
  if (raw.length < (stride + 1) * height) throw new Error("Truncated PNG image");
  return { width, height, data: toRgb(unfilter(raw, stride, height, channels), channels, colorType, palette) };
}

/** Undoes the per-row prediction filters of the PNG format (types 0 to 4). */
function unfilter(raw: Uint8Array, stride: number, height: number, bpp: number): Uint8Array {
  const out = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const source = y * (stride + 1) + 1;
    const row = y * stride;
    const filter = raw[source - 1];
    for (let i = 0; i < stride; i++) {
      const left = i >= bpp ? out[row + i - bpp]! : 0;
      const up = y > 0 ? out[row + i - stride]! : 0;
      let predicted = 0;
      if (filter === 1) predicted = left;
      else if (filter === 2) predicted = up;
      else if (filter === 3) predicted = (left + up) >> 1;
      else if (filter === 4) {
        const corner = y > 0 && i >= bpp ? out[row + i - stride - bpp]! : 0;
        const dLeft = Math.abs(up - corner);
        const dUp = Math.abs(left - corner);
        const dCorner = Math.abs(left + up - 2 * corner);
        predicted = dLeft <= dUp && dLeft <= dCorner ? left : dUp <= dCorner ? up : corner;
      }
      out[row + i] = raw[source + i]! + predicted;
    }
  }
  return out;
}

/** Expands gray and palette pixels to RGB and drops the alpha channel. */
function toRgb(pixels: Uint8Array, channels: number, colorType: number, palette: Uint8Array): Uint8Array {
  if (colorType === 2) return pixels;
  const count = pixels.length / channels;
  const rgb = new Uint8Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = i * channels;
    for (let c = 0; c < 3; c++) {
      rgb[i * 3 + c] =
        colorType === 3 ? (palette[pixels[p]! * 3 + c] ?? 0) : colorType === 6 ? pixels[p + c]! : pixels[p]!;
    }
  }
  return rgb;
}
