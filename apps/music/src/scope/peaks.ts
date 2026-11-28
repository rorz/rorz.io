// Each bin holds minimum, maximum, and sum of squares. The last bin may be partial.
interface PeakLevel {
  bins: Float32Array<ArrayBuffer>;
  step: number;
}

const BASE_STEP = 32;
const makePeaks = (samples: Float32Array) => {
  let step = BASE_STEP;
  let count = Math.ceil(samples.length / step);
  let bins = new Float32Array(count * 3);
  for (let bin = 0; bin < count; bin++) {
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    let energy = 0;
    const stop = Math.min(samples.length, (bin + 1) * step);
    for (let i = bin * step; i < stop; i++) {
      const value = samples[i] ?? 0;
      min = Math.min(min, value);
      max = Math.max(max, value);
      energy += value * value;
    }
    bins[bin * 3] = min;
    bins[bin * 3 + 1] = max;
    bins[bin * 3 + 2] = energy;
  }
  const levels: PeakLevel[] = [
    {
      bins,
      step,
    },
  ];
  while (count > 1) {
    const next = new Float32Array(Math.ceil(count / 2) * 3);
    for (let i = 0; i < count; i += 2) {
      const a = i * 3;
      next[a / 2] = Math.min(bins[a] ?? 0, bins[a + 3] ?? Number.POSITIVE_INFINITY);
      next[a / 2 + 1] = Math.max(bins[a + 1] ?? 0, bins[a + 4] ?? Number.NEGATIVE_INFINITY);
      next[a / 2 + 2] = (bins[a + 2] ?? 0) + (bins[a + 5] ?? 0);
    }
    bins = next;
    step *= 2;
    count = bins.length / 3;
    levels.push({
      bins,
      step,
    });
  }
  return levels;
};

// Consume aligned cached bins and the few uncovered raw samples at either edge.
// A one-sample transient stays in its exact pixel at every zoom level.
const measure = (samples: Float32Array, levels: PeakLevel[], start: number, end: number) => {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  let energy = 0;
  let i = start;
  while (i < end) {
    if (i % BASE_STEP === 0 && end - i >= BASE_STEP) {
      const available = Math.floor(Math.log2((end - i) / BASE_STEP));
      const alignment = i === 0 ? available : 31 - Math.clz32((i / BASE_STEP) & -(i / BASE_STEP));
      const level = levels[Math.min(available, alignment, levels.length - 1)];
      if (level) {
        const bin = (i / level.step) * 3;
        min = Math.min(min, level.bins[bin] ?? 0);
        max = Math.max(max, level.bins[bin + 1] ?? 0);
        energy += level.bins[bin + 2] ?? 0;
        i += level.step;
        continue;
      }
    }
    const value = samples[i] ?? 0;
    min = Math.min(min, value);
    max = Math.max(max, value);
    energy += value * value;
    i++;
  }
  return {
    max,
    min,
    rms: Math.sqrt(energy / Math.max(1, end - start)),
  };
};

export { makePeaks, measure, type PeakLevel };
