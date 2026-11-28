import { expect, test } from "bun:test";
import FFT from "fft.js";
import { defaults } from "./effects.ts";
import { createRenderer, outputFrames } from "./stretch.ts";

const rate = 8192;
const tone = (hz: number, n = rate) =>
  Float32Array.from(
    {
      length: n,
    },
    (_, i) => 0.25 * Math.sin((2 * Math.PI * i * hz) / rate),
  );
const settings = {
  effects: defaults(rate),
  end: rate,
  factor: 8,
  size: 1024,
  start: 0,
};
const peakHz = (samples: Float32Array) => {
  const n = 4096;
  const fft = new FFT(n);
  const spectrum = new Float64Array(n * 2);
  const signal = Float32Array.from(
    {
      length: n,
    },
    (_, i) => (samples[i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)),
  );
  fft.realTransform(spectrum, signal);
  let peak = 0,
    best = 0;
  for (let k = 1; k < n / 2; k++) {
    const energy = (spectrum[2 * k] ?? 0) ** 2 + (spectrum[2 * k + 1] ?? 0) ** 2;
    if (energy > best) {
      best = energy;
      peak = k;
    }
  }
  return (peak * rate) / n;
};
const energy = (a: Float32Array) => a.reduce((sum, n) => sum + n * n, 0) / a.length;

test("a stretched tone retains pitch, and transposition and frequency shift move it by their own units", () => {
  const input = [
    tone(256),
  ];
  const render = (pitch: number, shift: number) =>
    createRenderer(
      input,
      {
        ...settings,
        effects: {
          ...settings.effects,
          pitch,
          shift,
        },
      },
      rate,
    )(8192, 4096)[0] ?? new Float32Array();
  expect(Math.abs(peakHz(render(0, 0)) - 256)).toBeLessThan(8);
  expect(Math.abs(peakHz(render(12, 0)) - 512)).toBeLessThan(12);
  expect(Math.abs(peakHz(render(0, 96)) - 352)).toBeLessThan(8);
});

test("random access matches uninterrupted rendering across grain boundaries and preserves opposing stereo phases", () => {
  const left = tone(321);
  const input = [
    left,
    left.map((v) => -v),
  ];
  const render = createRenderer(input, settings, rate);
  const full = render(0, 12_501);
  const seek = createRenderer(input, settings, rate)(715, 3409);
  expect(seek[0]).toEqual(full[0]?.slice(715, 4124));
  expect(energy(full[0] ?? new Float32Array())).toBeGreaterThan(0.005);
  const inverted = full[1] ?? new Float32Array();
  expect(full[0]?.every((sample, i) => sample === -(inverted[i] ?? 0))).toBe(true);
  expect(render(outputFrames(settings) - 17, 1024)[0]?.length).toBe(17);
});

test("spectral filters reject out-of-band energy, and changing stereo width survives the 1× bypass", () => {
  const input = [
    tone(256),
  ];
  const render = (highCut: number, harmonics: number, fundamental: number) =>
    createRenderer(
      input,
      {
        ...settings,
        effects: {
          ...settings.effects,
          fundamental,
          harmonics,
          highCut,
        },
      },
      rate,
    )(4096, 4096)[0] ?? new Float32Array();
  const baseline = energy(render(rate / 2, 0, 220));
  expect(energy(render(64, 0, 220))).toBeLessThan(baseline * 0.001);
  expect(energy(render(rate / 2, 100, 200))).toBeLessThan(baseline * 0.01);
  expect(energy(render(rate / 2, 100, 256))).toBeGreaterThan(baseline * 0.3);
  const left = tone(256);
  const stereo = createRenderer(
    [
      left,
      left.map((v) => -v),
    ],
    {
      ...settings,
      effects: {
        ...settings.effects,
        width: 0,
      },
      factor: 1,
    },
    rate,
  )(0, rate);
  expect(stereo.every((ch) => ch.every((v) => v === 0))).toBe(true);
});

test("full spectral blur preserves the audible difference between noise and tone settings", () => {
  const input = [
    tone(256),
  ];
  const power = (balance: number) => {
    const render = createRenderer(
      input,
      {
        ...settings,
        effects: {
          ...settings.effects,
          spread: 100,
          tone: balance,
        },
      },
      rate,
    );
    return energy(render(8192, 4096)[0] ?? new Float32Array());
  };
  expect(power(100)).toBeGreaterThan(power(-100) * 4);
});

test("a selected silent region never admits a neighbouring transient under a wide analysis window", () => {
  const samples = new Float32Array(400);
  samples[99] = 1;
  samples[112] = -1;
  const cut = {
    ...settings,
    end: 112,
    factor: 2.5,
    start: 100,
  };
  const out = createRenderer(
    [
      samples,
    ],
    cut,
    rate,
  )(0, 400)[0];
  expect(out).toEqual(new Float32Array(30));
});
