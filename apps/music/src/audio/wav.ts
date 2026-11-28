type Depth = 16 | 24 | 32;
const dataSize = (frames: number, channels: number, depth: Depth) =>
  frames * channels * (depth / 8);
const wavHeader = (frames: number, channels: number, rate: number, depth: Depth) => {
  const float = depth === 32;
  const size = dataSize(frames, channels, depth);
  const header = new Uint8Array(float ? 56 : 44);
  const riffSize = size + (size % 2) + header.length - 8;
  if (riffSize > 0xff_ff_ff_ff) {
    throw new Error(
      "This exceeds WAV’s 4 GiB limit. Shorten the selection or lower the stretch factor.",
    );
  }
  const view = new DataView(header.buffer);
  const text = (at: number, value: string) => header.set(new TextEncoder().encode(value), at);
  text(0, "RIFF");
  view.setUint32(4, riffSize, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, float ? 3 : 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * channels * (depth / 8), true);
  view.setUint16(32, channels * (depth / 8), true);
  view.setUint16(34, depth, true);
  if (float) {
    text(36, "fact");
    view.setUint32(40, 4, true);
    view.setUint32(44, frames, true);
  }
  text(header.length - 8, "data");
  view.setUint32(header.length - 4, size, true);
  return header;
};

const encodePcm = (channels: Float32Array[], depth: Depth) => {
  const count = channels[0]?.length ?? 0;
  const data = new Uint8Array(dataSize(count, channels.length, depth));
  const view = new DataView(data.buffer);
  let offset = 0;
  for (let i = 0; i < count; i++) {
    for (const channel of channels) {
      const sample = channel[i] ?? 0;
      if (depth === 32) {
        view.setFloat32(offset, sample, true);
      } else {
        const limit = 2 ** (depth - 1);
        const value = Math.max(-limit, Math.min(limit - 1, Math.round(sample * limit)));
        if (depth === 16) {
          view.setInt16(offset, value, true);
        } else {
          view.setUint16(offset, value & 0xff_ff, true);
          view.setInt8(offset + 2, value >> 16);
        }
      }
      offset += depth / 8;
    }
  }
  return data;
};

export { type Depth, dataSize, encodePcm, wavHeader };
