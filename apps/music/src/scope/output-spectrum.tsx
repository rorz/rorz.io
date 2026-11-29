import { useEffect, useId, useRef } from "react";
import { frequencyBins } from "../audio/analyse.ts";
import { outputFrames } from "../audio/stretch.ts";
import type { PlaybackControls } from "../audio/timeline.ts";
import type { Source } from "../audio/use-source.ts";

const OutputSpectrum = ({
  analysers,
  controls,
  cursor,
  source,
}: {
  analysers: () => AnalyserNode[] | undefined;
  controls: PlaybackControls;
  cursor: number | null;
  source: Source;
}) => {
  const rate = source.buffer.sampleRate;
  const heading = useId();
  const ref = useRef<HTMLCanvasElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!(canvas && ctx)) {
      return;
    }
    const levels = new Float32Array(frequencyBins);
    const power = new Float32Array(levels.length);
    power.fill(Number.NEGATIVE_INFINITY);
    const live = cursor === null;
    let analysisRate = rate;
    let active = true;
    let raf = 0;
    let last = Number.NEGATIVE_INFINITY;
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = globalThis.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const nyquist = analysisRate / 2;
      if (live && readout.current) {
        let bin = 1;
        for (let k = 2; k < power.length - 1; k++) {
          if ((power[k] ?? Number.NEGATIVE_INFINITY) > (power[bin] ?? Number.NEGATIVE_INFINITY)) {
            bin = k;
          }
        }
        const peak = power[bin] ?? Number.NEGATIVE_INFINITY;
        const a = power[bin - 1] ?? peak;
        const b = power[bin + 1] ?? peak;
        const offset = (0.5 * (a - b)) / (a - 2 * peak + b);
        const hz =
          ((bin + (Number.isFinite(offset) ? Math.max(-0.5, Math.min(0.5, offset)) : 0)) *
            nyquist) /
          levels.length;
        readout.current.textContent =
          peak > -84 ? `Peak ${Math.round(hz)} Hz · ${peak.toFixed(1)} dBFS` : "—";
      }
      const left = 34,
        right = w - 16,
        bottom = h - 21;
      const xFor = (hz: number) =>
        left + (Math.log(hz / 20) / Math.log(nyquist / 20)) * (right - left);
      ctx.font = "10px ui-monospace, monospace";
      ctx.lineWidth = 1 / dpr;
      ctx.strokeStyle = live ? "#444" : "#e4e4e4";
      ctx.fillStyle = live ? "#aaa" : "#767676";
      for (const hz of [
        50,
        100,
        500,
        1000,
        5000,
        10_000,
      ]) {
        if (hz >= nyquist) {
          continue;
        }
        const x = xFor(hz);
        ctx.beginPath();
        ctx.moveTo(x, 4);
        ctx.lineTo(x, bottom);
        ctx.stroke();
        ctx.fillText(hz >= 1000 ? hz / 1000 + "k" : String(hz), x - 7, h - 6);
      }
      ctx.fillText("0", 8, 10);
      ctx.fillText("−84", 4, bottom);
      ctx.strokeStyle = live ? "#fff" : "#b0b0b0";
      ctx.lineWidth = live ? 1.25 : 1;
      ctx.beginPath();
      for (let x = left; x < right; x++) {
        const binAt = (col: number) =>
          Math.max(
            1,
            Math.floor(
              (20 * (nyquist / 20) ** ((col - left) / (right - left)) * levels.length) / nyquist,
            ),
          );
        const a = binAt(x);
        const b = Math.min(levels.length, Math.max(a + 1, binAt(x + 1)));
        let db = -84;
        for (let i = a; i < b; i++) {
          db = Math.max(db, power[i] ?? Number.NEGATIVE_INFINITY);
        }
        const y = 4 + (bottom - 4) * Math.max(0, Math.min(1, -db / 84));
        if (x === left) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 35) {
        return;
      }
      last = now;
      const nodes = analysers() ?? [];
      analysisRate = nodes[0]?.context.sampleRate ?? rate;
      power.fill(Number.NEGATIVE_INFINITY);
      for (const node of nodes) {
        node.getFloatFrequencyData(levels);
        for (let i = 0; i < levels.length; i++) {
          power[i] = Math.max(
            power[i] ?? Number.NEGATIVE_INFINITY,
            levels[i] ?? Number.NEGATIVE_INFINITY,
          );
        }
      }
      draw();
    };
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    let pending: ReturnType<typeof globalThis.setTimeout> | undefined;
    if (cursor === null) {
      raf = requestAnimationFrame(tick);
    } else {
      const { settings } = controls;
      const offset = Math.max(
        0,
        Math.min(
          outputFrames(settings) - frequencyBins * 2,
          Math.round((cursor - settings.start) * settings.factor) - frequencyBins,
        ),
      );
      pending = globalThis.setTimeout(() => {
        source.engine
          .request({
            hold: controls.freeze
              ? Math.max(settings.start, Math.min(settings.end - 1, cursor))
              : undefined,
            kind: "inspect",
            offset,
            settings,
          })
          .then((data) => {
            if (active) {
              power.set(data);
              draw();
            }
          })
          .catch(() => {
            if (active && readout.current) {
              readout.current.textContent = "Unavailable";
            }
          });
      }, 24);
    }
    return () => {
      active = false;
      observer.disconnect();
      globalThis.clearTimeout(pending);
      cancelAnimationFrame(raf);
    };
  }, [
    analysers,
    controls,
    cursor,
    rate,
    source,
  ]);
  return (
    <section
      aria-labelledby={heading}
      className={
        cursor === null
          ? "border-neutral-700 border-t bg-black text-white"
          : "border-neutral-200 border-t bg-neutral-50 text-neutral-500"
      }
    >
      <div className="flex justify-between gap-3 px-3 pt-2 font-mono text-xs">
        <h2 id={heading}>Spectrum</h2>
        {cursor === null ? <span className="text-neutral-300" ref={readout} /> : null}
      </div>
      <canvas
        aria-label="Frequency spectrum of the processed output"
        className="block h-20 w-full sm:h-24"
        ref={ref}
        role="img"
      />
    </section>
  );
};

export { OutputSpectrum };
