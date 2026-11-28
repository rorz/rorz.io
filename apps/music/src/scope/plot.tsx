import { type ChangeEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { Source } from "../audio/use-source.ts";
import { clock, timeAtFrame } from "../format.ts";
import { type Dimensions, drawScope, inset } from "./draw.ts";
import { Ruler } from "./ruler.tsx";
import { useGestures } from "./use-gestures.ts";
import type { Viewport } from "./viewport.ts";

interface PlotProps {
  frame: number;
  factor: number;
  freeze: boolean;
  onClear: () => void;
  onView: (view: Viewport) => void;
  onSeek: (frame: number) => void;
  onSelect: (region: Viewport) => void;
  region: Viewport;
  source: Source;
  view: Viewport;
}
const Plot = ({
  frame,
  factor,
  freeze,
  onClear,
  onSeek,
  onSelect,
  onView,
  region,
  source,
  view,
}: PlotProps) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const keyboardRange = useRef<{
    anchor: number;
    edge: number;
  } | null>(null);
  const [dimensions, setDimensions] = useState<Dimensions>({
    height: 0,
    ratio: 1,
    width: 0,
  });
  const { drag, hover, input, surface } = useGestures({
    length: source.buffer.length,
    onSeek,
    onSelect,
    onView,
    view,
  });
  useEffect(() => {
    const element = canvas.current;
    if (!element) {
      return;
    }
    const resize = () => {
      const { height, width } = element.getBoundingClientRect();
      setDimensions({
        height,
        ratio: globalThis.devicePixelRatio || 1,
        width,
      });
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    globalThis.addEventListener("resize", resize);
    resize();
    return () => {
      observer.disconnect();
      globalThis.removeEventListener("resize", resize);
    };
  }, []);
  useEffect(() => {
    if (canvas.current && dimensions.width > 0) {
      drawScope(canvas.current, {
        dimensions,
        source,
        view,
      });
    }
  }, [
    dimensions,
    source,
    view,
  ]);
  const span = view.end - view.start;
  const percent = (pos: number) => (100 * (pos - view.start)) / span;
  const seekWithKeys = (event: ChangeEvent<HTMLInputElement>) =>
    onSeek(Number(event.currentTarget.value));
  const resetKeyboardRange = () => {
    keyboardRange.current = null;
  };
  const selectWithKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!event.shiftKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) {
      if (event.key !== "Shift") {
        resetKeyboardRange();
      }
      return;
    }
    event.preventDefault();
    const last = keyboardRange.current;
    const extending =
      last &&
      Math.min(last.anchor, last.edge) === region.start &&
      Math.max(last.anchor, last.edge) === region.end;
    const anchor = extending
      ? last.anchor
      : Math.max(view.start, Math.min(view.end, Math.round(frame)));
    const step = Math.max(1, Math.round(span / 100)) * (event.key === "ArrowLeft" ? -1 : 1);
    const edge = Math.max(view.start, Math.min(view.end, (extending ? last.edge : anchor) + step));
    keyboardRange.current = {
      anchor,
      edge,
    };
    if (edge === anchor) {
      onClear();
    } else {
      onSelect({
        end: Math.max(anchor, edge),
        start: Math.min(anchor, edge),
      });
    }
  };
  const selection = drag ?? region;
  const left = Math.max(0, Math.min(100, percent(selection.start)));
  const right = Math.max(0, Math.min(100, 100 - percent(selection.end)));
  const selected = region.start > 0 || region.end < source.buffer.length;
  const endPosition = percent(selection.end);
  const endInView = endPosition >= 0 && endPosition <= 100;
  const roomAfterPlayhead =
    ((view.end - frame) / span) * (dimensions.width - inset.left - inset.right);
  const clearSelection = () => {
    onClear();
    input.current?.focus({
      preventScroll: true,
    });
  };
  return (
    <div className="relative h-44 w-full sm:h-auto sm:min-h-36 sm:flex-1">
      {selected ? (
        <div
          className="pointer-events-none absolute top-0 z-20 motion-safe:transition-opacity motion-safe:duration-100 motion-safe:starting:opacity-0"
          style={{
            height: inset.top,
            left: inset.left,
            right: inset.right,
          }}
        >
          {endInView ? (
            <span
              aria-hidden="true"
              className="absolute top-1/2 bottom-0 w-px bg-red-400"
              style={{
                left: `min(${endPosition}%, calc(100% - 1px))`,
              }}
            />
          ) : null}
          <button
            aria-keyshortcuts="Escape"
            className="pointer-events-auto absolute top-0 inline-flex h-6 w-28 max-w-full -translate-x-1/2 items-center justify-center gap-1 whitespace-nowrap border border-white bg-black px-1 text-white text-xs hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-red-400 pointer-coarse:before:absolute pointer-coarse:before:-inset-y-1 pointer-coarse:before:inset-x-0"
            onClick={clearSelection}
            style={{
              left: `clamp(min(50%, 3.5rem), ${endPosition}%, max(50%, calc(100% - 3.5rem)))`,
            }}
            title="Clear selection (Esc)"
            type="button"
          >
            <svg aria-hidden="true" className="size-3 shrink-0" fill="none" viewBox="0 0 12 12">
              <path d="m2.5 2.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            Clear selection
          </button>
        </div>
      ) : null}
      <Ruler
        factor={factor}
        rate={source.buffer.sampleRate}
        region={region}
        view={view}
        width={dimensions.width}
      />
      <canvas
        aria-label="Waveform with per-channel peaks and RMS energy"
        className="absolute inset-0 block h-full w-full"
        ref={canvas}
        role="img"
      />
      <div
        className="group absolute cursor-crosshair touch-none overflow-hidden select-none"
        ref={surface}
        style={{
          bottom: inset.bottom,
          left: inset.left,
          right: inset.right,
          top: inset.top,
        }}
      >
        {left > 0 && (
          <div
            className="pointer-events-none absolute inset-y-0 left-0 border-red-400/80 border-r bg-black/55"
            style={{
              width: left + "%",
            }}
          />
        )}
        {right > 0 && (
          <div
            className="pointer-events-none absolute inset-y-0 right-0 bg-black/55"
            style={{
              width: right + "%",
            }}
          />
        )}
        {(selected || drag !== null) && endInView ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-px bg-red-400"
            style={{
              left: `min(${endPosition}%, calc(100% - 1px))`,
            }}
          />
        ) : null}
        {frame >= view.start && frame <= view.end && (
          <div
            className="pointer-events-none absolute inset-y-0 z-10 w-px bg-red-500"
            style={{
              left: Math.min(99.95, percent(frame)) + "%",
            }}
          >
            {freeze ? (
              <span
                className={
                  "absolute top-1 bg-red-600 px-1 font-mono text-white text-xs " +
                  (roomAfterPlayhead < 56 ? "right-1" : "left-1")
                }
              >
                Frozen
              </span>
            ) : null}
            <span className="absolute top-0 left-0 size-0 border-t-8 border-t-red-500 border-r-6 border-r-transparent group-has-focus-visible:border-t-white" />
          </div>
        )}
        {hover !== null && (
          <div
            className="pointer-events-none absolute inset-y-0 border-red-400/40 border-l border-dashed"
            style={{
              left: percent(hover) + "%",
            }}
          />
        )}
        <input
          aria-description="Shift and the left or right arrow extend a selection from the playhead."
          aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"
          aria-label="Source playhead. Click to seek or drag to select a region"
          aria-valuetext={clock(
            timeAtFrame(frame, region.start, factor, source.buffer.sampleRate),
            true,
          )}
          className="pointer-events-none absolute inset-0 m-0 h-full w-full opacity-0"
          max={view.end}
          min={view.start}
          onBlur={resetKeyboardRange}
          onChange={seekWithKeys}
          onKeyDown={selectWithKeys}
          ref={input}
          step={1}
          type="range"
          value={Math.min(view.end, Math.max(view.start, Math.round(frame)))}
        />
      </div>

      {hover !== null && (
        <output
          aria-live="off"
          className="pointer-events-none absolute right-3 bottom-full mb-1.5 bg-white px-1.5 py-0.5 font-mono text-black text-xs"
        >
          {timeAtFrame(hover, region.start, factor, source.buffer.sampleRate).toFixed(3)} s
        </output>
      )}
    </div>
  );
};

export { Plot };
