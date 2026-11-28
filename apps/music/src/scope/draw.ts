import type { Source } from "../audio/use-source.ts";
import { measure, type PeakLevel } from "./peaks.ts";
import type { Viewport } from "./viewport.ts";

interface Dimensions {
  height: number;
  ratio: number;
  width: number;
}
const inset = {
  bottom: 26,
  left: 34,
  right: 16,
  top: 28,
};
const plotSize = ({ height, width }: Dimensions) => ({
  h: Math.max(1, height - inset.top - inset.bottom),
  w: Math.max(1, width - inset.left - inset.right),
});
const lane = (
  ctx: CanvasRenderingContext2D,
  samples: Float32Array,
  levels: PeakLevel[],
  {
    view,
    w,
    y,
    amplitude,
    ratio,
  }: {
    view: Viewport;
    w: number;
    y: number;
    amplitude: number;
    ratio: number;
  },
) => {
  const span = view.end - view.start;
  const pixels = Math.ceil(w * ratio);
  const density = span / pixels;
  if (density < 1) {
    const dots = span / w < 0.15;
    ctx.beginPath();
    for (let i = view.start; i < view.end; i++) {
      const x = inset.left + ((i - view.start) * w) / span;
      const v = y - (samples[i] ?? 0) * amplitude;
      if (i === view.start) {
        ctx.moveTo(x, v);
      } else {
        ctx.lineTo(x, v);
      }
    }
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = "#aaa";
    ctx.stroke();
    if (dots) {
      ctx.fillStyle = "#fff";
      for (let i = view.start; i < view.end; i++) {
        ctx.beginPath();
        ctx.arc(
          inset.left + ((i - view.start) * w) / span,
          y - (samples[i] ?? 0) * amplitude,
          2,
          0,
          2 * Math.PI,
        );
        ctx.fill();
      }
    }
    return;
  }
  const peak = new Path2D();
  const energy = new Path2D();
  for (let pixel = 0; pixel < pixels; pixel++) {
    const first = view.start + Math.floor(pixel * density);
    const last =
      pixel === pixels - 1
        ? view.end
        : Math.min(view.end, view.start + Math.floor((pixel + 1) * density));
    const { min, max, rms } = measure(samples, levels, first, Math.max(first + 1, last));
    const x = inset.left + ((pixel + 0.5) * w) / pixels;
    peak.moveTo(x, y - max * amplitude);
    peak.lineTo(x, y - min * amplitude + 0.45 / ratio);
    energy.moveTo(x, y - Math.min(max, rms) * amplitude);
    energy.lineTo(x, y - Math.max(min, -rms) * amplitude + 0.45 / ratio);
  }
  ctx.lineWidth = w / pixels + 0.18 / ratio;
  ctx.strokeStyle = "#fff";
  ctx.stroke(peak);
  ctx.strokeStyle = "#aaa";
  ctx.stroke(energy);
};

const drawScope = (
  canvas: HTMLCanvasElement,
  {
    source,
    view,
    dimensions,
  }: {
    source: Source;
    view: Viewport;
    dimensions: Dimensions;
  },
) => {
  const { height, ratio, width } = dimensions;
  const { h, w } = plotSize(dimensions);
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const { left, top } = inset;
  const { buffer, peaks } = source;
  ctx.font = "10px ui-monospace, monospace";
  ctx.lineWidth = 1 / ratio;
  ctx.textBaseline = "middle";
  const channels = buffer.numberOfChannels;
  const laneHeight = h / channels;
  for (let c = 0; c < channels; c++) {
    const y = top + laneHeight * (c + 0.5);
    ctx.fillStyle = "#a3a3a3";
    ctx.textAlign = "right";
    ctx.fillText(
      channels === 1
        ? "M"
        : ([
            "L",
            "R",
          ][c] ?? ""),
      left - 11,
      y,
    );
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(left + w, y);
    ctx.strokeStyle = "#525252";
    ctx.stroke();
    lane(ctx, buffer.getChannelData(c), peaks[c] ?? [], {
      amplitude: laneHeight * 0.49,
      ratio,
      view,
      w,
      y,
    });
  }
};

export { type Dimensions, drawScope, inset };
