import { type ChangeEvent, type PointerEvent, useEffect, useRef } from "react";
import type { Source } from "../audio/use-source.ts";
import { buttonClass } from "../buttons.ts";
import { Fader } from "../fader.tsx";
import { measure } from "./peaks.ts";
import { anchored, bounds, type Viewport } from "./viewport.ts";

interface ZoomProps {
  source: Source;
  view: Viewport;
  frame: number;
  region: Viewport;
  onView: (view: Viewport) => void;
}
const Zoom = ({ source, view, frame, region, onView }: ZoomProps) => {
  const { length } = source.buffer;
  const span = view.end - view.start;
  const canvas = useRef<HTMLCanvasElement>(null);
  const origin = useRef<{
    view: Viewport;
    x: number;
    mode: "left" | "right" | "pan";
  } | null>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!(el && ctx)) {
      return;
    }
    const draw = () => {
      const ratio = globalThis.devicePixelRatio || 1;
      const { width: w, height: h } = el.getBoundingClientRect();
      el.width = Math.max(1, Math.round(w * ratio));
      el.height = Math.max(1, Math.round(h * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const channel = source.buffer.getChannelData(0);
      const peaks = source.peaks[0] ?? [];
      ctx.fillStyle = "#777";
      for (let x = 0; x < w; x++) {
        const a = Math.min(length - 1, Math.floor((x / w) * length)),
          b = Math.min(length, Math.max(a + 1, Math.floor(((x + 1) / w) * length)));
        const range = measure(channel, peaks, a, b);
        ctx.fillRect(
          x,
          ((1 - range.max) * h) / 2,
          1,
          Math.max(1, ((range.max - range.min) * h) / 2),
        );
      }
    };
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    draw();
    return () => observer.disconnect();
  }, [
    source,
    length,
  ]);
  const factor = length / span;
  const zoomLabel = Number(factor.toFixed(1)) + "×";
  const maxZoom = Math.max(1, length / Math.min(32, length));
  const multiplierWidth = String(Math.floor(maxZoom)).length + 3;
  const setZoom = (zoom: number) => {
    const anchor = frame >= view.start && frame <= view.end ? (frame - view.start) / span : 0.5;
    onView(
      anchored(length, view, length / zoom, {
        from: anchor,
      }),
    );
  };
  const fit = () =>
    onView({
      end: length,
      start: 0,
    });
  const selectionView = bounds(length, region.start, region.end - region.start);
  const selected = region.start > 0 || region.end < length;
  const fitSelection = () => onView(selectionView);
  const getFrame = (event: PointerEvent<HTMLInputElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return Math.round(((event.clientX - box.left) / box.width) * length);
  };
  const down = (event: PointerEvent<HTMLInputElement>) => {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    event.currentTarget.focus({
      preventScroll: true,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
    const at = getFrame(event);
    const edge = (8 * length) / event.currentTarget.getBoundingClientRect().width;
    let mode: "left" | "right" | "pan" = "pan";
    if (Math.min(Math.abs(at - view.start), Math.abs(at - view.end)) <= edge) {
      mode = Math.abs(at - view.start) <= Math.abs(at - view.end) ? "left" : "right";
    }
    const base =
      mode === "pan" && (at < view.start || at > view.end)
        ? bounds(length, at - span / 2, span)
        : view;
    if (base !== view) {
      onView(base);
    }
    origin.current = {
      mode,
      view: base,
      x: at,
    };
  };
  const move = (event: PointerEvent<HTMLInputElement>) => {
    const g = origin.current;
    if (!g) {
      return;
    }
    const dx = getFrame(event) - g.x;
    const min = Math.min(length, 32);
    if (g.mode === "left") {
      onView({
        end: g.view.end,
        start: Math.max(0, Math.min(g.view.end - min, g.view.start + dx)),
      });
    } else if (g.mode === "right") {
      onView({
        end: Math.min(length, Math.max(g.view.start + min, g.view.end + dx)),
        start: g.view.start,
      });
    } else {
      onView(bounds(length, g.view.start + dx, g.view.end - g.view.start));
    }
  };
  const up = () => {
    origin.current = null;
  };
  const pan = (e: ChangeEvent<HTMLInputElement>) =>
    onView(bounds(length, e.currentTarget.valueAsNumber, span));
  return (
    <div className="grid grid-cols-1 items-center gap-x-4 gap-y-1.5 border-black border-t px-3 py-2 lg:grid-cols-[auto_minmax(0,1fr)]">
      <div className="flex min-w-0 items-center gap-0.5">
        <span className="mr-1 font-mono text-xs">Zoom</span>
        <span className="flex w-28 min-w-8 shrink sm:w-40">
          <Fader
            change={setZoom}
            label="Timeline zoom"
            log={true}
            max={maxZoom}
            min={1}
            resetValue={1}
            step={0.1}
            value={factor}
            valueText={zoomLabel}
          />
        </span>
        <span
          className="inline-flex h-6 shrink-0 items-center whitespace-nowrap font-mono text-xs leading-none tabular-nums"
          style={{
            width: multiplierWidth + "ch",
          }}
        >
          {zoomLabel}
        </span>
        <button
          className={
            buttonClass + " ml-1.5 inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap"
          }
          disabled={span === length}
          onClick={fit}
          title="Reset zoom"
          type="button"
        >
          <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 16 16">
            <path
              d="M9 2.5h4.5V7m0-4.5L9 7M7 13.5H2.5V9m0 4.5L7 9"
              stroke="currentColor"
              strokeLinecap="square"
              strokeWidth="1.5"
            />
          </svg>
          Reset
        </button>
        {selected ? (
          <button
            className={buttonClass + " ml-0.5 inline-flex h-7 shrink-0 items-center gap-1"}
            disabled={view.start === selectionView.start && view.end === selectionView.end}
            onClick={fitSelection}
            title="Zoom to selection"
            type="button"
          >
            <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 16 16">
              <path
                d="M4 2H2v12h2m8-12h2v12h-2M4 8h8m-6-2L4 8l2 2m4-4 2 2-2 2"
                stroke="currentColor"
                strokeWidth="1.25"
              />
            </svg>
            Selection
          </button>
        ) : null}
      </div>
      <div className="flex h-7 min-w-0 items-center gap-1.5">
        <div className="relative h-full min-w-0 flex-1 overflow-hidden border border-neutral-400 bg-neutral-100 focus-within:outline-1">
          <canvas
            aria-label="Full file waveform overview"
            className="absolute inset-0 h-full w-full"
            ref={canvas}
            role="img"
          />
          <span
            className="pointer-events-none absolute inset-y-0 border-x-2 border-black"
            style={{
              boxShadow: "0 0 0 9999px rgb(0 0 0 / 18%)",
              clipPath: "inset(0 -100vw)",
              left: (100 * view.start) / length + "%",
              width: (100 * span) / length + "%",
            }}
          />
          <input
            aria-label="Pan overview. Drag either edge to zoom"
            className="absolute inset-0 h-full w-full cursor-grab touch-none opacity-0 active:cursor-grabbing"
            max={length - span}
            min={0}
            onChange={pan}
            onLostPointerCapture={up}
            onPointerCancel={up}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            step={1}
            title="Drag the window to pan · Drag either edge to zoom"
            type="range"
            value={view.start}
          />
          {selected ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 border-x border-red-500 bg-red-500/5"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(135deg, color-mix(in srgb, var(--color-red-500) 20%, transparent) 0 1px, transparent 1px 5px)",
                left: (region.start / length) * 100 + "%",
                right: ((length - region.end) / length) * 100 + "%",
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
};

export { Zoom };
