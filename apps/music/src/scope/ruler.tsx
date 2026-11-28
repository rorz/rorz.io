import type { ReactElement } from "react";
import { maxStretch } from "../audio/stretch.ts";
import { clock, timeAtFrame } from "../format.ts";
import { TimeTicker } from "../ticker.tsx";
import { inset } from "./draw.ts";
import type { Viewport } from "./viewport.ts";

interface RulerProps {
  view: Viewport;
  region: Viewport;
  factor: number;
  rate: number;
  width: number;
}
const Ruler = ({ view, region, factor, rate, width }: RulerProps) => {
  const plot = Math.max(1, width - inset.left - inset.right);
  const t0 = timeAtFrame(view.start, region.start, factor, rate);
  const span = timeAtFrame(view.end, view.start, factor, rate);
  const end = timeAtFrame(region.end, region.start, factor, rate);
  const ideal = span / Math.max(2, plot / 90);
  const magnitude = 10 ** Math.floor(Math.log10(ideal));
  const step =
    ([
      1,
      2,
      5,
      10,
    ].find((n) => n * magnitude >= ideal) ?? 10) * magnitude;
  const x = (t: number) => ((t - t0) / span) * 100;
  const endVisible = region.end >= view.start && region.end <= view.end;
  const endX = x(end);
  const pairEndpoints =
    region.start >= view.start && endVisible && ((endX - x(0)) * plot) / 100 < 72;
  const ticks: ReactElement[] = [];
  const first = Math.ceil(Math.max(0, t0) / step - 1e-8);
  const last = Math.floor(Math.min(end, t0 + span) / step + 1e-8);
  for (let n = first; n <= last; n++) {
    const t = n * step;
    const pos = x(t);
    const nearEnd = endVisible && (Math.abs(endX - pos) * plot) / 100 < 72;
    const label =
      t === 0
        ? clock(0)
        : step < 0.1
          ? t.toFixed(Math.min(6, Math.ceil(-Math.log10(step)))) + "s"
          : clock(t, step < 1);
    ticks.push(
      <span
        className="absolute inset-y-0 w-px bg-neutral-800"
        key={t}
        style={{
          left: pos + "%",
        }}
      >
        {!nearEnd && <span className="absolute top-full -translate-x-1/2 pt-1">{label}</span>}
      </span>,
    );
  }
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute font-mono text-neutral-400 text-xs tabular-nums"
      style={{
        bottom: inset.bottom,
        left: inset.left,
        right: inset.right,
        top: inset.top,
      }}
    >
      {ticks}
      {endVisible ? (
        <span
          className="absolute inset-y-0 w-px bg-neutral-600"
          style={{
            left: endX + "%",
          }}
        >
          <span
            className={
              "absolute top-full whitespace-nowrap pt-1 text-white " +
              (endX < 15 ? "" : "-translate-x-full")
            }
          >
            {pairEndpoints ? "00:00 → " : ""}
            <TimeTicker
              maxSeconds={timeAtFrame(region.end, region.start, maxStretch, rate)}
              seconds={end}
            />
          </span>
        </span>
      ) : null}
    </div>
  );
};

export { Ruler };
