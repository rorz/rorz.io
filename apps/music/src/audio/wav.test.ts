import { expect, test } from "bun:test";
import { encodePcm, wavHeader } from "./wav.ts";

test("24-bit PCM is stereo-interleaved little endian, clips at signed limits and pads an odd-sized mono RIFF", () => {
  const pcm = encodePcm(
    [
      Float32Array.of(-2, 0.5),
      Float32Array.of(2, -0.5),
    ],
    24,
  );
  expect([
    ...pcm,
  ]).toEqual([
    0,
    0,
    128,
    255,
    255,
    127,
    0,
    0,
    64,
    0,
    0,
    192,
  ]);
  const header = new DataView(wavHeader(1, 1, 48_000, 24).buffer);
  expect(header.getUint32(4, true)).toBe(40);
  expect(header.getUint32(40, true)).toBe(3);
  expect(() => wavHeader(2 ** 30, 2, 48_000, 24)).toThrow("4 GiB");
});
test("float WAV declares its frame count and preserves values above full scale", () => {
  const header = wavHeader(2, 1, 44_100, 32);
  const view = new DataView(header.buffer);
  expect(view.getUint16(20, true)).toBe(3);
  expect(new TextDecoder().decode(header.slice(36, 40))).toBe("fact");
  expect(view.getUint32(44, true)).toBe(2);
  expect(view.getUint32(52, true)).toBe(8);
  const data = encodePcm(
    [
      Float32Array.of(-1.25, 1.5),
    ],
    32,
  );
  expect(new DataView(data.buffer).getFloat32(4, true)).toBe(1.5);
});
