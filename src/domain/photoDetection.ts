/** A rectangle in pixels, measured from the image's upper-left corner. */
export interface Rectangle {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A decoded image as rows of 8-bit RGB pixels. */
export interface RgbImage {
  width: number;
  height: number;
  data: Uint8Array;
}

/** A pixel belongs to the sheet's white background when all its channels reach this value. */
const BACKGROUND_LEVEL = 200;
/** Smallest share of the sheet's width and height a photo can take; anything smaller is text. */
const MIN_WIDTH_SHARE = 0.08;
const MIN_HEIGHT_SHARE = 0.04;
/** How far apart, as a share of the sheet, two edges can be and still belong to the same row or column. */
const ALIGNMENT_SHARE = 0.03;
/**
 * The tallest gap, as a share of the sheet's height, between two pieces of
 * one photo. Different photos are further apart, with a label in between.
 */
const MAX_SPLIT_SHARE = 0.015;

/** A rectangle as inclusive edges, which is easier to grow and compare. */
interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Finds the portal photos on an IFS sheet: photos laid out in a grid on
 * a white page, each under its own label. Returns them in reading order,
 * which is the order of the passcode's positions.
 *
 * Works by grouping touching non-white pixels and keeping the groups too
 * big to be text. It is meant for a small thumbnail of the sheet, since
 * the Workers free plan allows only 10 ms of CPU per request.
 */
export function detectPhotos(image: RgbImage): Rectangle[] {
  const { width, height } = image;
  const large = mergeOverlapping(findGroups(image)).filter(
    (b) => b.x1 - b.x0 + 1 >= width * MIN_WIDTH_SHARE && b.y1 - b.y0 + 1 >= height * MIN_HEIGHT_SHARE
  );
  // A white band across a photo, such as a wall, splits it in two. Only
  // done once the labels are gone, since they are just as close.
  const photos = mergeOverlapping(large, height * MAX_SPLIT_SHARE);

  // Photos in a row hang from the same line, and photos in a column share
  // their sides. Restoring that recovers the edges of a photo with, for
  // example, a white sky that blends into the page.
  const rows = alignEdge(photos, "y0", height * ALIGNMENT_SHARE, Math.min);
  alignEdge(photos, "x0", width * ALIGNMENT_SHARE, Math.min);
  alignEdge(photos, "x1", width * ALIGNMENT_SHARE, Math.max);

  return rows
    .flatMap((row) => row.sort((a, b) => a.x0 - b.x0))
    .map((b) => ({ left: b.x0, top: b.y0, width: b.x1 - b.x0 + 1, height: b.y1 - b.y0 + 1 }));
}

/** Bounding boxes of every group of touching non-background pixels. */
function findGroups({ width, height, data }: RgbImage): Box[] {
  const pending = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < pending.length; i++, p += 3) {
    pending[i] =
      data[p]! < BACKGROUND_LEVEL || data[p + 1]! < BACKGROUND_LEVEL || data[p + 2]! < BACKGROUND_LEVEL ? 1 : 0;
  }

  const boxes: Box[] = [];
  // Each pixel enters the stack at most once, so this size always suffices.
  const stack = new Int32Array(pending.length);
  for (let start = 0; start < pending.length; start++) {
    if (!pending[start]) continue;
    const box: Box = { x0: width, y0: height, x1: 0, y1: 0 };
    let size = 0;
    pending[start] = 0;
    stack[size++] = start;
    while (size > 0) {
      const index = stack[--size]!;
      const x = index % width;
      const y = (index - x) / width;
      if (x < box.x0) box.x0 = x;
      if (x > box.x1) box.x1 = x;
      if (y < box.y0) box.y0 = y;
      if (y > box.y1) box.y1 = y;
      for (let ny = Math.max(0, y - 1); ny <= Math.min(height - 1, y + 1); ny++) {
        for (let nx = Math.max(0, x - 1); nx <= Math.min(width - 1, x + 1); nx++) {
          const neighbor = ny * width + nx;
          if (!pending[neighbor]) continue;
          pending[neighbor] = 0;
          stack[size++] = neighbor;
        }
      }
    }
    boxes.push(box);
  }
  return boxes;
}

/**
 * Joins boxes that overlap: pieces of one photo separated by white areas
 * inside it. Boxes one above the other are also joined if the empty rows
 * between them are at most `maxGap`.
 */
function mergeOverlapping(boxes: Box[], maxGap = 0): Box[] {
  const merged: Box[] = [];
  // Edges are inclusive, so boxes with no empty rows between them are 1 apart.
  const reach = maxGap > 0 ? maxGap + 1 : 0;
  for (const box of boxes) {
    let current = box;
    // Growing the box can make it reach others already checked, so search
    // again after every merge.
    for (;;) {
      const i = merged.findIndex(
        (m) => m.x0 <= current.x1 && current.x0 <= m.x1 && m.y0 - current.y1 <= reach && current.y0 - m.y1 <= reach
      );
      if (i === -1) break;
      const [other] = merged.splice(i, 1);
      current = {
        x0: Math.min(current.x0, other!.x0),
        y0: Math.min(current.y0, other!.y0),
        x1: Math.max(current.x1, other!.x1),
        y1: Math.max(current.y1, other!.y1),
      };
    }
    merged.push(current);
  }
  return merged;
}

/**
 * Groups boxes whose given edge is nearly the same and moves that edge to
 * the outermost position in each group. Returns the groups in order.
 */
function alignEdge(boxes: Box[], edge: keyof Box, tolerance: number, outermost: (...values: number[]) => number): Box[][] {
  const groups: Box[][] = [];
  for (const box of [...boxes].sort((a, b) => a[edge] - b[edge])) {
    const last = groups.at(-1);
    if (last && box[edge] - last.at(-1)![edge] <= tolerance) last.push(box);
    else groups.push([box]);
  }
  for (const group of groups) {
    const value = outermost(...group.map((b) => b[edge]));
    for (const box of group) box[edge] = value;
  }
  return groups;
}

/** Converts a rectangle found on a thumbnail to the original image's pixels, clamped to its bounds. */
export function scaleRectangle(
  rect: Rectangle,
  from: { width: number; height: number },
  to: { width: number; height: number }
): Rectangle {
  const sx = to.width / from.width;
  const sy = to.height / from.height;
  const left = Math.floor(rect.left * sx);
  const top = Math.floor(rect.top * sy);
  return {
    left,
    top,
    width: Math.min(to.width, Math.ceil((rect.left + rect.width) * sx)) - left,
    height: Math.min(to.height, Math.ceil((rect.top + rect.height) * sy)) - top,
  };
}
