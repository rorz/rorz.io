import { expect, test } from "bun:test";
import { makePeaks, measure } from "./peaks.ts";

test("arbitrary zoom intervals retain single-sample peaks, RMS energy and a partial last bin", () => {
  const samples = Float32Array.from(
    {
      length: 1007,
    },
    (_, i) => 0.03 * Math.sin(i),
  );
  samples[288] = -0.95;
  samples[289] = 0.91;
  samples[1006] = 0.8;
  const levels = makePeaks(samples);
  for (const [from, to] of [
    [
      3,
      288,
    ],
    [
      288,
      289,
    ],
    [
      289,
      771,
    ],
    [
      32,
      1007,
    ],
    [
      986,
      1007,
    ],
  ] as const) {
    const slice = samples.slice(from, to);
    const got = measure(samples, levels, from, to);
    expect(got.min).toBe(Math.min(...slice));
    expect(got.max).toBe(Math.max(...slice));
    expect(got.rms).toBeCloseTo(
      Math.sqrt(slice.reduce((sum, v) => sum + v * v, 0) / slice.length),
      6,
    );
  }
});
