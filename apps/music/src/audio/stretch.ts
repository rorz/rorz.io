import FFT from "fft.js";
import { createSpectralShaper, type Effects, mixOutput } from "./effects.ts";

interface StretchSettings {
  effects: Effects;
  end: number;
  factor: number;
  size: number;
  start: number;
}

const defaultStretch = 8;
const defaultWindowSize = 8192;
const maxStretch = 1000;
const outputFrames = ({ end, factor, start }: StretchSettings) =>
  Math.round((end - start) * factor);

const createRenderer = (
  channels: Float32Array[],
  settings: StretchSettings,
  rate: number,
  hold?: number,
) => {
  const { end, factor, size, start } = settings;
  const shape = createSpectralShaper(settings.effects, size, rate);
  const fft = new FFT(size);
  const hop = size / 2;
  const window = Float32Array.from(
    {
      length: size,
    },
    (_, i) => Math.sin((Math.PI * (i + 0.5)) / size),
  );
  const input = new Float32Array(size);
  const phases = new Float32Array(size);
  const spectrum = new Float64Array(size * 2);
  const inverse = new Float64Array(size * 2);
  const allocateGrain = () => channels.map(() => new Float32Array(size));
  let left = allocateGrain();
  let right = allocateGrain();
  let previousHop = -2;

  const synthesize = (index: number, target: Float32Array[]) => {
    const offset = (hold ?? start + Math.round((index * hop) / factor)) - hop;
    // Seeding per grain makes seeking and independent export chunks sample-identical.
    let seed = Math.imul(index + 1, 0x9e_37_79_b1) >>> 0 || 1;
    for (let bin = 1; bin < hop; bin++) {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      const angle = (seed >>> 0) * ((2 * Math.PI) / 0x1_00_00_00_00);
      phases[bin * 2] = Math.cos(angle);
      phases[bin * 2 + 1] = Math.sin(angle);
    }
    for (const [channel, samples] of channels.entries()) {
      for (let i = 0; i < size; i++) {
        const frame = offset + i;
        input[i] = frame >= start && frame < end ? (samples[frame] ?? 0) * (window[i] ?? 0) : 0;
      }
      fft.realTransform(spectrum, input);
      shape?.(spectrum);
      // Rotate each bin equally across channels to preserve their relative phase.
      for (let bin = 2; bin < size; bin += 2) {
        const real = spectrum[bin] ?? 0;
        const imag = spectrum[bin + 1] ?? 0;
        const cos = phases[bin] ?? 0;
        const sin = phases[bin + 1] ?? 0;
        spectrum[bin] = real * cos - imag * sin;
        spectrum[bin + 1] = real * sin + imag * cos;
      }
      fft.completeSpectrum(spectrum);
      fft.inverseTransform(inverse, spectrum);
      const grain = target[channel];
      if (grain) {
        for (let i = 0; i < size; i++) {
          grain[i] = (inverse[2 * i] ?? 0) * (window[i] ?? 0) * Math.SQRT2;
        }
      }
    }
  };

  return (offset: number, length: number) => {
    const count =
      hold === undefined ? Math.max(0, Math.min(length, outputFrames(settings) - offset)) : length;
    if (factor === 1 && !shape && hold === undefined) {
      return mixOutput(
        channels.map((samples) => samples.slice(start + offset, start + offset + count)),
        settings.effects,
      );
    }
    const result = channels.map(() => new Float32Array(count));
    let written = 0;
    while (written < count) {
      const frame = offset + written;
      const index = Math.floor(frame / hop);
      if (index !== previousHop) {
        if (index === previousHop + 1) {
          [left, right] = [
            right,
            left,
          ];
        } else {
          synthesize(index, left);
        }
        synthesize(index + 1, right);
        previousHop = index;
      }
      const within = frame % hop;
      const take = Math.min(count - written, hop - within);
      for (const [channel, out] of result.entries()) {
        const a = left[channel];
        const b = right[channel];
        for (let i = 0; i < take; i++) {
          out[written + i] = (a?.[hop + within + i] ?? 0) + (b?.[within + i] ?? 0);
        }
      }
      written += take;
    }
    return mixOutput(result, settings.effects);
  };
};

export {
  createRenderer,
  defaultStretch,
  defaultWindowSize,
  maxStretch,
  outputFrames,
  type StretchSettings,
};
