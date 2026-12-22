import { describe, expect, it } from "vitest";
import { detectPhotos, scaleRectangle, type Rectangle } from "../../src/domain/photoDetection.js";
import { nextPhotoPosition } from "../../src/domain/photos.js";
import { decodePng } from "../../src/domain/png.js";
import { drawPage, encodePng, pngFile } from "../sheet.js";

const rect = (left: number, top: number, width: number, height: number): Rectangle => ({ left, top, width, height });

describe("detectPhotos", () => {
  // The layout of a real sheet: 4 + 4 + 3 photos of different heights,
  // aligned by their upper edge.
  const heights = [77, 37, 45, 32, 77, 77, 77, 58, 33, 77, 25];
  const photos = heights.map((h, i) => rect(19 + (i % 4) * 53, 38 + Math.floor(i / 4) * 96, 43, h));

  it("finds every photo in reading order", () => {
    expect(detectPhotos(drawPage(240, 339, photos))).toEqual(photos);
  });

  it("ignores labels and titles", () => {
    const text = [rect(19, 20, 3, 4), rect(23, 20, 3, 4), rect(19, 33, 12, 3), rect(60, 20, 18, 5)];
    expect(detectPhotos(drawPage(240, 339, [...photos, ...text]))).toEqual(photos);
  });

  it("recovers edges that blend into the page, using the rest of the row and column", () => {
    const faded = photos.map((p, i) => (i === 0 ? rect(p.left + 3, p.top + 5, p.width - 3, p.height - 5) : p));
    expect(detectPhotos(drawPage(240, 339, faded))).toEqual(photos);
  });

  it("joins the pieces of a photo split by a white area inside it", () => {
    const pieces = [rect(20, 20, 60, 10), rect(20, 30, 10, 50), rect(50, 50, 20, 20)];
    expect(detectPhotos(drawPage(200, 200, pieces))).toEqual([rect(20, 20, 60, 60)]);
  });

  it("joins a photo split by a white band, but not two photos in a column", () => {
    // The band leaves nothing overlapping: just two pieces, 3 rows apart.
    const column = [rect(20, 20, 60, 22), rect(20, 45, 60, 40), rect(20, 100, 60, 40)];
    const label = rect(20, 91, 25, 5);
    expect(detectPhotos(drawPage(240, 339, [...column, label]))).toEqual([rect(20, 20, 60, 65), rect(20, 100, 60, 40)]);
  });

  it("finds nothing on a blank page", () => {
    expect(detectPhotos(drawPage(50, 50, []))).toEqual([]);
  });
});

describe("scaleRectangle", () => {
  it("scales to the original image without exceeding it", () => {
    const from = { width: 240, height: 339 };
    const to = { width: 905, height: 1280 };
    expect(scaleRectangle(rect(24, 0, 24, 339), from, to)).toEqual(rect(90, 0, 91, 1280));
    expect(scaleRectangle(rect(200, 300, 40, 39), from, to)).toEqual(rect(754, 1132, 151, 148));
  });
});

describe("decodePng", () => {
  it("returns the original pixels", async () => {
    const page = drawPage(30, 20, [rect(5, 5, 10, 10)]);
    expect(await decodePng(await encodePng(page))).toEqual(page);
  });

  it("undoes every row filter", async () => {
    // Five gray rows, all meaning 10 20 40, each with a different filter.
    const rows = new Uint8Array([0, 10, 20, 40, 1, 10, 10, 20, 2, 0, 0, 0, 3, 5, 5, 10, 4, 0, 0, 0]);
    const { data } = await decodePng(await pngFile(3, 5, 0, rows));
    const row = [10, 10, 10, 20, 20, 20, 40, 40, 40];
    expect([...data]).toEqual([...row, ...row, ...row, ...row, ...row]);
  });

  it("reads palettes and drops transparency", async () => {
    const palette = await decodePng(await pngFile(2, 1, 3, new Uint8Array([0, 1, 0]), [1, 2, 3, 4, 5, 6]));
    expect([...palette.data]).toEqual([4, 5, 6, 1, 2, 3]);
    const rgba = await decodePng(await pngFile(1, 1, 6, new Uint8Array([0, 7, 8, 9, 0])));
    expect([...rgba.data]).toEqual([7, 8, 9]);
  });

  it("rejects anything else", async () => {
    await expect(decodePng(new Uint8Array(50))).rejects.toThrow("Not a PNG");
    await expect(decodePng(await pngFile(9, 9, 2, new Uint8Array([0])))).rejects.toThrow("Truncated");
  });
});

describe("nextPhotoPosition", () => {
  it.each([
    [[], 0, 1],
    [[1], 1, 2],
    [[3], 3, 4],
    [[2, 3], 2, 4],
    [[1, 2], 0, 3],
    [[2, 5], 5, 1],
    [[1, 2, 3, 4, 5], 5, null],
  ])("with %j reported, after %i comes %s", (reported, after, expected) => {
    expect(nextPhotoPosition(5, new Set(reported), after)).toBe(expected);
  });
});
