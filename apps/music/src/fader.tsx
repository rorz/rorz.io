import type { ChangeEvent, KeyboardEvent } from "react";
import { type NumberControl, nextChoice, snapControl } from "./control-value.ts";
import { Rotary } from "./rotary.tsx";

interface FaderProps extends NumberControl {
  label: string;
  resetValue: number;
  unit?: string | undefined;
  valueText?: string | undefined;
  log?: boolean;
  centerZero?: boolean;
  rotary?: boolean;
  marks?: readonly number[] | undefined;
}
const divisions = [
  0,
  0.125,
  0.25,
  0.375,
  0.5,
  0.625,
  0.75,
  0.875,
  1,
];
const Fader = ({
  label,
  change,
  resetValue,
  unit = "",
  valueText,
  log = false,
  centerZero = false,
  rotary = false,
  marks,
  ...control
}: FaderProps) => {
  const { min, max, step, value, choices } = control;
  const logOffset = min === 0 ? 1 : 0;
  const scale = (n: number) => {
    if (choices) {
      return choices.indexOf(n);
    }
    if (centerZero) {
      return n / (n < 0 ? -min : max);
    }
    return log ? Math.log(n + logOffset) : n;
  };
  const low = scale(min);
  const high = scale(max);
  const fraction = (n: number) => (scale(n) - low) / (high - low || 1);
  const position = fraction(value);
  const origin = min < 0 && max > 0 ? fraction(0) : 0;
  const stops = (marks ?? choices)?.map(fraction) ?? divisions;
  const set = (raw: number) => {
    const next = snapControl(raw, control);
    if (next !== value) {
      change(next);
    }
  };
  const setRail = (raw: number) => {
    if (choices) {
      set(choices[Math.round(raw)] ?? value);
    } else if (centerZero) {
      set(raw * (raw < 0 ? -min : max));
    } else {
      set(raw >= high ? max : log ? Math.exp(raw) - logOffset : raw);
    }
  };
  const reset = () => set(resetValue);
  const slide = (event: ChangeEvent<HTMLInputElement>) =>
    setRail(event.currentTarget.valueAsNumber);
  const turn = (at: number) => setRail(low + at * (high - low));
  // Move in displayed units even on a logarithmic rail. Shift and Page keys make coarse edits.
  const nudge = (e: KeyboardEvent<HTMLInputElement>) => {
    const big = e.shiftKey ? 10 : 1;
    const offsets: Record<string, number> = {
      ArrowDown: -big,
      ArrowLeft: -big,
      ArrowRight: big,
      ArrowUp: big,
      PageDown: -10,
      PageUp: 10,
    };
    const steps = offsets[e.key];
    if (steps !== undefined || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      if (steps === undefined) {
        set(e.key === "Home" ? min : max);
      } else {
        set(choices ? nextChoice(choices, value, steps) : value + steps * step);
      }
    }
  };
  const input = {
    "aria-label": label,
    "aria-valuemax": max,
    "aria-valuemin": min,
    "aria-valuenow": value,
    "aria-valuetext": valueText ?? value + (unit ? " " + unit : ""),
    max: high,
    min: low,
    onChange: slide,
    onDoubleClick: reset,
    onKeyDown: nudge,
    step: log || centerZero ? "any" : choices ? 1 : step,
    type: "range",
    value: scale(value),
  };
  if (rotary) {
    const neutral = resetValue > min && resetValue < max ? fraction(resetValue) : undefined;
    return <Rotary input={input} move={turn} neutral={neutral} position={position} />;
  }
  return (
    <span className="group relative block h-6 min-w-0 flex-1 pointer-coarse:h-10">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1.5 top-1/2 h-px bg-neutral-400"
      >
        {stops.map((stop) => (
          <i
            className={
              stop === 0 || stop === 1 || stop === 0.5
                ? "absolute bottom-0 h-1.5 w-px bg-neutral-500"
                : "absolute bottom-0 h-1 w-px bg-neutral-300"
            }
            key={stop}
            style={{
              left: stop * 100 + "%",
            }}
          />
        ))}
        <i
          className="absolute -top-px h-0.5 bg-black group-active:bg-red-600"
          style={{
            left: Math.min(origin, position) * 100 + "%",
            width: Math.abs(position - origin) * 100 + "%",
          }}
        />
      </span>
      <input
        {...input}
        className="sound-fader absolute inset-0 m-0 h-full w-full cursor-ew-resize touch-manipulation appearance-none bg-transparent focus-visible:outline-1 focus-visible:outline-black"
      />
    </span>
  );
};

export { Fader };
