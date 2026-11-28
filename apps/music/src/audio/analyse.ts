import FFT from "fft.js";

const frequencyBins = 2048;
// Match AnalyserNode's Blackman window and FFT scaling for the paused and live views.
const inspectSpectrum = (channels: Float32Array[]) => {
  const n = frequencyBins * 2;
  const fft = new FFT(n);
  const mono = new Float32Array(n);
  const complex = new Float64Array(n * 2);
  const result = new Float32Array(frequencyBins).fill(Number.NEGATIVE_INFINITY);
  for (const samples of channels) {
    for (let i = 0; i < n; i++) {
      const phase = (2 * Math.PI * i) / n;
      mono[i] = (samples[i] ?? 0) * (0.42 - 0.5 * Math.cos(phase) + 0.08 * Math.cos(2 * phase));
    }
    fft.realTransform(complex, mono);
    for (let i = 0; i < frequencyBins; i++) {
      const amplitude = Math.hypot(complex[i * 2] ?? 0, complex[i * 2 + 1] ?? 0) / n;
      result[i] = Math.max(result[i] ?? Number.NEGATIVE_INFINITY, 20 * Math.log10(amplitude));
    }
  }
  return result;
};

export { frequencyBins, inspectSpectrum };
