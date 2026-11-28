interface Effects {
  pitch: number;
  cents: number;
  shift: number;
  harmonics: number;
  fundamental: number;
  partials: number;
  bandwidth: number;
  spread: number;
  tone: number;
  lowCut: number;
  highCut: number;
  tilt: number;
  width: number;
  gain: number;
}
const defaults = (rate: number): Effects => ({
  bandwidth: 35,
  cents: 0,
  fundamental: 220,
  gain: 0,
  harmonics: 0,
  highCut: rate / 2,
  lowCut: 0,
  partials: 12,
  pitch: 0,
  shift: 0,
  spread: 0,
  tilt: 0,
  tone: 0,
  width: 100,
});
const filterGain = (
  { lowCut, highCut, tilt }: Pick<Effects, "lowCut" | "highCut" | "tilt">,
  hz: number,
  nyquist: number,
) => {
  let weight = 1;
  if (lowCut > 0) {
    weight /= Math.sqrt(1 + (lowCut / Math.max(0.01, hz)) ** 8);
  }
  if (highCut < nyquist) {
    weight /= Math.sqrt(1 + (hz / highCut) ** 8);
  }
  if (tilt !== 0) {
    weight *= 10 ** (Math.max(-30, Math.min(18, tilt * Math.log2(Math.max(20, hz) / 1000))) / 20);
  }
  return weight;
};
const createSpectralShaper = (fx: Effects, size: number, rate: number) => {
  const ratio = 2 ** ((fx.pitch + fx.cents / 100) / 12);
  const moving = ratio !== 1 || fx.shift !== 0;
  const masking = fx.harmonics > 0 || fx.lowCut > 0 || fx.highCut < rate / 2 || fx.tilt !== 0;
  const smoothing = fx.spread !== 0 || fx.tone !== 0;
  if (!(moving || masking || smoothing)) {
    return;
  }
  const bins = size / 2 + 1;
  const resolution = rate / size;
  const gain = new Float32Array(bins);
  const indices = new Float64Array(bins);
  const magnitude = new Float64Array(bins);
  const prefix = new Float64Array(bins + 1);
  const shaped = new Float64Array(bins);
  const mapped = new Float64Array(size * 2);
  const radius = Math.max(1, Math.round(0.004 * size * (fx.spread / 100) ** 2));
  const toneRadius = Math.max(3, Math.round(90 / resolution));
  for (let k = 0; k < bins; k++) {
    const hz = k * resolution;
    indices[k] = (hz - fx.shift) / (resolution * ratio);
    let weight = filterGain(fx, hz, rate / 2);
    if (fx.harmonics > 0) {
      const harmonic = Math.round(hz / fx.fundamental);
      const center = harmonic * fx.fundamental;
      const sigma = Math.max(resolution * 0.6, center * (2 ** (fx.bandwidth / 1200) - 1));
      const pass =
        harmonic >= 1 && harmonic <= fx.partials
          ? Math.exp(-0.5 * ((hz - center) / sigma) ** 2)
          : 0;
      weight *= 1 + ((pass - 1) * fx.harmonics) / 100;
    }
    gain[k] = weight;
  }
  const meanPower = (k: number, r: number) => {
    const a = Math.max(0, k - r);
    const b = Math.min(bins, k + r + 1);
    return Math.max(0, ((prefix[b] ?? 0) - (prefix[a] ?? 0)) / (b - a));
  };
  return (spectrum: Float64Array) => {
    for (let k = 0; k < bins; k++) {
      const energy = (spectrum[2 * k] ?? 0) ** 2 + (spectrum[2 * k + 1] ?? 0) ** 2;
      magnitude[k] = Math.sqrt(energy);
      prefix[k + 1] = (prefix[k] ?? 0) + energy;
    }
    if (fx.tone === 0) {
      shaped.set(magnitude);
    } else {
      for (let k = 0; k < bins; k++) {
        const amplitude = magnitude[k] ?? 0;
        const prominence = amplitude / Math.sqrt(meanPower(k, toneRadius) + 1e-18);
        const tonal = Math.max(0, Math.min(1, (prominence - 1) / 1.5));
        shaped[k] = amplitude * (1 - (Math.abs(fx.tone) / 100) * (fx.tone > 0 ? 1 - tonal : tonal));
      }
      if (fx.spread !== 0) {
        // Blur the energy that survived the tone filter.
        for (let k = 0; k < bins; k++) {
          prefix[k + 1] = (prefix[k] ?? 0) + (shaped[k] ?? 0) ** 2;
        }
      }
    }
    if (fx.spread !== 0) {
      for (let k = 0; k < bins; k++) {
        const amplitude = shaped[k] ?? 0;
        shaped[k] = amplitude + ((Math.sqrt(meanPower(k, radius)) - amplitude) * fx.spread) / 100;
      }
    }
    for (let k = 0; k < bins; k++) {
      const from = indices[k] ?? -1;
      const a = Math.floor(from);
      if (from < 0 || from > bins - 1) {
        mapped[2 * k] = 0;
        mapped[2 * k + 1] = 0;
        continue;
      }
      const fraction = from - a;
      const nearest = Math.round(from);
      const amplitude =
        ((shaped[a] ?? 0) * (1 - fraction) + (shaped[a + 1] ?? 0) * fraction) * (gain[k] ?? 0);
      const original = magnitude[nearest] ?? 0;
      // Interpolate magnitudes, retaining a single complex phase for both stereo channels.
      mapped[2 * k] =
        original > 1e-14 ? ((spectrum[nearest * 2] ?? 0) / original) * amplitude : amplitude;
      mapped[2 * k + 1] =
        original > 1e-14 ? ((spectrum[nearest * 2 + 1] ?? 0) / original) * amplitude : 0;
    }
    mapped[1] = 0;
    mapped[size + 1] = 0;
    spectrum.set(mapped.subarray(0, size + 2));
  };
};

const mixOutput = (channels: Float32Array<ArrayBuffer>[], fx: Effects) => {
  const gain = 10 ** (fx.gain / 20);
  const [left, right] = channels;
  if (left && right && fx.width !== 100) {
    const width = fx.width / 100;
    for (let i = 0; i < left.length; i++) {
      const a = left[i] ?? 0;
      const b = right[i] ?? 0;
      const mid = (a + b) / 2;
      const side = ((a - b) * width) / 2;
      left[i] = (mid + side) * gain;
      right[i] = (mid - side) * gain;
    }
  } else if (gain !== 1) {
    for (const channel of channels) {
      for (let i = 0; i < channel.length; i++) {
        channel[i] = (channel[i] ?? 0) * gain;
      }
    }
  }
  return channels;
};

export { createSpectralShaper, defaults, type Effects, filterGain, mixOutput };
