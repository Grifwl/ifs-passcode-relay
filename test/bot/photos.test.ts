import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { getSharedUpload } from "../../src/db/photos.js";
import { fakeImages } from "../sheet.js";
import { buttons, FakeTelegram, messagesTo, photosTo, startEvent, testUser, type ApiCall } from "../telegram.js";

const anna = testUser(1, "Anna");
const biel = testUser(2, "Biel");
const carla = testUser(3, "Carla");
const SHEET = { document: { file_id: "sheet", mime_type: "image/png", file_size: 1000 } };

let telegram: FakeTelegram;
let images: ReturnType<typeof fakeImages>;
let event: { id: number; code: string };

/** Starts an event with five positions and a sheet with this many photos. */
async function start(photos: number, others = [biel]): Promise<void> {
  images = fakeImages(photos);
  telegram = new FakeTelegram({ ...env, IMAGES: images.binding });
  event = await startEvent(telegram, anna, others, "XXXXX");
}

/** Uploads the sheet and taps the first button offered. Returns what the tap caused. */
async function share(): Promise<ApiCall[]> {
  const [accept] = buttons(await telegram.sendFile(anna, SHEET));
  return telegram.tap(anna, accept!);
}

beforeEach(() => start(5));

describe("uploading the sheet", () => {
  it("shows the cut photos to the administrator only, and shares nothing yet", async () => {
    const calls = await telegram.sendFile(anna, SHEET);
    const album = calls.find((c) => c.method === "sendMediaGroup")!;
    expect(album.payload.media.map((m: any) => m.caption)).toEqual([1, 2, 3, 4, 5].map((n) => `Position ${n}`));
    expect(calls.every((c) => c.payload.chat_id === undefined || c.payload.chat_id === anna.id)).toBe(true);
    expect(await getSharedUpload(env.DB, event.id)).toBeNull();
    expect(images.transforms).toHaveLength(6);
    expect(images.transforms[1]!.trim).toEqual({ left: 100, top: 200, width: 400, height: 450 });
  });

  it("compresses a large sheet once, and works on the result", async () => {
    await telegram.sendFile(anna, SHEET);
    expect(images.inputSizes).toEqual(Array(6).fill(5));
    images.inputSizes.length = 0;
    const calls = await telegram.sendFile(anna, { document: { ...SHEET.document, file_id: "large-sheet" } });
    expect(images.inputSizes).toEqual([600_000, ...Array(6).fill(10)]);
    expect(calls.some((c) => c.method === "sendMediaGroup")).toBe(true);
  });

  it("accepts a message forwarded from a group, and ignores its caption", async () => {
    const sizes = [{ file_id: "thumbnail" }, { file_id: "sheet", file_size: 5 }];
    for (const caption of [undefined, "Passcode puzzle! 5 A", "/leave"]) {
      const calls = await telegram.sendFile(anna, {
        photo: sizes,
        caption,
        caption_entities: caption?.startsWith("/") ? [{ type: "bot_command", offset: 0, length: caption.length }] : [],
        forward_origin: { type: "user", date: 0, sender_user: carla },
      });
      expect(calls.find((c) => c.method === "getFile")!.payload.file_id).toBe("sheet");
      expect(messagesTo(calls, anna).at(-1)).toContain("I found 5 photos");
    }
    const { results } = await env.DB.prepare("SELECT * FROM passcode_reports").all();
    expect(results).toEqual([]);
    expect(messagesTo(await telegram.send(anna, "/current"), anna)[0]).toContain(event.code);
  });

  it("splits 11 photos into albums Telegram accepts, in order", async () => {
    images = fakeImages(11);
    telegram = new FakeTelegram({ ...env, IMAGES: images.binding });
    await telegram.send(carla, "/newevent Eleven");
    const calls = await telegram.sendFile(carla, SHEET);
    const albums = calls.filter((c) => c.method === "sendMediaGroup").map((c) => c.payload.media.length);
    expect(albums).toEqual([6, 5]);
    await telegram.tap(carla, buttons(calls)[0]!);
    const sent = photosTo(await telegram.send(carla, "/photo"), carla);
    expect(sent).toEqual(Array.from({ length: 11 }, (_, i) => `file-${i + 1}`));
  });

  it("sends each participant the first photo they need once confirmed", async () => {
    await telegram.send(biel, "1 A");
    const calls = await share();
    expect(photosTo(calls, anna)).toEqual(["file-1"]);
    expect(photosTo(calls, biel)).toEqual(["file-2"]);
  });

  it("shares only once when the button is tapped twice", async () => {
    const [accept] = buttons(await telegram.sendFile(anna, SHEET));
    await telegram.tap(anna, accept!);
    expect(photosTo(await telegram.tap(anna, accept!), biel)).toEqual([]);
  });

  it("shares nothing when discarded", async () => {
    const [, discard] = buttons(await telegram.sendFile(anna, SHEET));
    expect(photosTo(await telegram.tap(anna, discard!), biel)).toEqual([]);
    expect(await getSharedUpload(env.DB, event.id)).toBeNull();
  });

  it("offers the whole image when the number of photos doesn't match", async () => {
    await start(4);
    const calls = await telegram.sendFile(anna, SHEET);
    expect(messagesTo(calls, anna).at(-1)).toContain("found 4 photos, but the passcode has 5");
    expect(images.transforms).toHaveLength(1);
    const shared = await telegram.tap(anna, buttons(calls)[0]!);
    expect(shared.filter((c) => c.method === "sendDocument").map((c) => c.payload)).toEqual([
      { chat_id: anna.id, document: "sheet" },
      { chat_id: biel.id, document: "sheet" },
    ]);
  });

  it("offers the whole image when Cloudflare Images fails", async () => {
    images.binding.info = () => Promise.reject(new Error("quota exceeded"));
    const calls = await telegram.sendFile(anna, SHEET);
    expect(messagesTo(calls, anna).at(-1)).toContain("couldn't cut up");
    expect(buttons(calls)[0]).toMatch(/^photos:whole:/);
  });

  it.each([
    ["a file that isn't an image", { document: { file_id: "x", mime_type: "application/pdf" } }, "isn't an image"],
    ["an image over 20 MB", { document: { ...SHEET.document, file_size: 21 * 1024 * 1024 } }, "too big"],
  ])("rejects %s", async (_name, file, message) => {
    const calls = await telegram.sendFile(anna, file);
    expect(calls).toHaveLength(1);
    expect(messagesTo(calls, anna)[0]).toContain(message);
  });

  it("only accepts images and button taps from the administrator", async () => {
    expect(messagesTo(await telegram.sendFile(biel, SHEET), biel)[0]).toContain("Only the event's administrator");
    const [accept] = buttons(await telegram.sendFile(anna, SHEET));
    await telegram.tap(biel, accept!);
    expect(await getSharedUpload(env.DB, event.id)).toBeNull();
  });

  it("limits the uploads per event", async () => {
    for (let i = 0; i < 5; i++) await telegram.sendFile(anna, SHEET);
    const used = images.transforms.length;
    expect(messagesTo(await telegram.sendFile(anna, SHEET), anna)[0]).toContain("limit");
    expect(images.transforms).toHaveLength(used);
  });
});

describe("receiving photos", () => {
  beforeEach(async () => {
    await share();
  });

  it("sends only the first one on joining, and explains /photo", async () => {
    const calls = await telegram.send(carla, `/join ${event.code}`);
    expect(photosTo(calls, carla)).toEqual(["file-1"]);
    expect(messagesTo(calls, carla)[0]).toContain("/photo");
  });

  it("follows each first report with the next photo that is missing", async () => {
    expect(photosTo(await telegram.send(biel, "3 A"), biel)).toEqual(["file-4"]);
    expect(photosTo(await telegram.send(biel, "2 A"), biel)).toEqual(["file-4"]);
    expect(photosTo(await telegram.send(biel, "5 A"), biel)).toEqual(["file-1"]);
    expect(photosTo(await telegram.send(biel, "1 A"), biel)).toEqual(["file-4"]);
    expect(photosTo(await telegram.send(biel, "4 A"), biel)).toEqual([]);
  });

  it("sends none after a correction, a repetition or a removal", async () => {
    await telegram.send(biel, "1 A");
    for (const text of ["1 B", "1 B", "1"]) expect(photosTo(await telegram.send(biel, text), biel)).toEqual([]);
  });

  it("waits for a conflicting report to be confirmed", async () => {
    await telegram.send(anna, "1 A");
    const calls = await telegram.send(biel, "1 B");
    expect(photosTo(calls, biel)).toEqual([]);
    expect(photosTo(await telegram.tap(biel, buttons(calls)[0]!), biel)).toEqual(["file-2"]);
  });

  it("also moves on after a report at a resolved position", async () => {
    await telegram.send(anna, "/resolve 1 A");
    expect(photosTo(await telegram.send(biel, "1 A"), biel)).toEqual(["file-2"]);
  });

  it("sends the requested photo, or all of them", async () => {
    expect(photosTo(await telegram.send(biel, "/photo 4"), biel)).toEqual(["file-4"]);
    expect(photosTo(await telegram.send(biel, "/photo"), biel)).toHaveLength(5);
    expect(photosTo(await telegram.send(biel, "/photo 6"), biel)).toEqual([]);
  });
});

it("says so when there are no photos", async () => {
  expect(messagesTo(await telegram.send(biel, "/photo 1"), biel)[0]).toContain("no portal photos yet");
});
