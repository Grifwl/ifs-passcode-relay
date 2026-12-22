import type { Rectangle, RgbImage } from "../src/domain/photoDetection.js";

/** Draws dark rectangles on a white page. */
export function drawPage(width: number, height: number, rects: Rectangle[]): RgbImage {
  const data = new Uint8Array(width * height * 3).fill(255);
  for (const r of rects) {
    for (let y = r.top; y < r.top + r.height; y++) {
      data.fill(90, (y * width + r.left) * 3, (y * width + r.left + r.width) * 3);
    }
  }
  return { width, height, data };
}

/** Builds a PNG file from raw, already filtered rows (each preceded by its filter type). */
export async function pngFile(
  width: number,
  height: number,
  colorType: number,
  rows: Uint8Array,
  palette?: number[]
): Promise<Uint8Array> {
  const chunk = (type: string, data: Uint8Array): Uint8Array => {
    // The checksum is left at zero: the decoder doesn't check it.
    const out = new Uint8Array(data.length + 12);
    new DataView(out.buffer).setUint32(0, data.length);
    out.set(new TextEncoder().encode(type), 4);
    out.set(data, 8);
    return out;
  };
  const header = new Uint8Array(13);
  new DataView(header.buffer).setUint32(0, width);
  new DataView(header.buffer).setUint32(4, height);
  header[8] = 8;
  header[9] = colorType;
  const compressed = new Blob([rows]).stream().pipeThrough(new CompressionStream("deflate"));
  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    ...(palette ? [chunk("PLTE", new Uint8Array(palette))] : []),
    chunk("IDAT", new Uint8Array(await new Response(compressed).arrayBuffer())),
    chunk("IEND", new Uint8Array()),
  ];
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

/** Encodes RGB pixels as an unfiltered PNG. */
export async function encodePng({ width, height, data }: RgbImage): Promise<Uint8Array> {
  const rows = new Uint8Array((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) rows.set(data.subarray(y * width * 3, (y + 1) * width * 3), y * (width * 3 + 1) + 1);
  return pngFile(width, height, 2, rows);
}

/**
 * Stands in for Cloudflare Images, for a 2400-pixel-wide sheet with
 * `photos` photos in rows of four. Records every transformation asked for,
 * and the size of the image each one was given. Compressing an image
 * without transforming it always results in 10 bytes.
 */
export function fakeImages(photos: number): {
  binding: ImagesBinding;
  transforms: ImageTransform[];
  inputSizes: number[];
} {
  const transforms: ImageTransform[] = [];
  const inputSizes: number[] = [];
  const rects = Array.from({ length: photos }, (_, i) => ({
    left: 10 + (i % 4) * 55,
    top: 20 + Math.floor(i / 4) * 60,
    width: 40,
    height: 45,
  }));
  const binding = {
    info: async () => ({ format: "image/png", fileSize: 5, width: 2400, height: 3000 }),
    input: (stream: ReadableStream) => ({
      output: async () => {
        inputSizes.push((await new Response(stream).arrayBuffer()).byteLength);
        return { response: () => new Response(new Uint8Array(10)) };
      },
      transform: (transform: ImageTransform) => {
        transforms.push(transform);
        return {
          output: async () => (inputSizes.push((await new Response(stream).arrayBuffer()).byteLength), {
            response: () =>
              new Response(
                new ReadableStream({
                  async start(controller) {
                    controller.enqueue(transform.trim ? new Uint8Array([1]) : await encodePng(drawPage(240, 300, rects)));
                    controller.close();
                  },
                })
              ),
          }),
        };
      },
    }),
  };
  return { binding: binding as unknown as ImagesBinding, transforms, inputSizes };
}
