import { type FocusEvent, type ReactNode, type Ref, useId } from "react";
import type { NumberControl } from "./control-value.ts";
import { Fader } from "./fader.tsx";
import { Info } from "./info.tsx";
import { useNumberField } from "./use-number-field.ts";

interface FaderFieldProps extends NumberControl {
  resetValue: number;
  label: string;
  unit?: string;
  hint?: string;
  info?: string;
  log?: boolean;
  centerZero?: boolean;
  rotary?: "inline" | "stacked";
  offAtZero?: boolean;
  marks?: readonly number[];
  railStep?: NumberControl["step"];
  railLabel?: string;
  hideLabel?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  children?: ReactNode;
}

const selectNumber = (event: FocusEvent<HTMLInputElement>) => event.currentTarget.select();

const FaderField = ({
  label,
  unit,
  hint,
  info,
  log = false,
  centerZero = false,
  rotary,
  offAtZero = false,
  marks,
  railStep,
  railLabel,
  hideLabel,
  inputRef,
  children,
  ...control
}: FaderFieldProps) => {
  const id = useId();
  const field = useNumberField(control);
  const off = offAtZero && control.value === 0;
  const readout = off ? "OFF" : children;
  const stacked = rotary === "stacked";
  return (
    <div>
      <div
        className={
          hideLabel
            ? "sr-only"
            : `flex items-center gap-1.5 text-xs font-medium ${stacked ? "justify-center" : ""}`
        }
      >
        <label htmlFor={id}>{label}</label>
        {info ? <Info label={label} text={info} /> : null}
      </div>
      {hint ? (
        <p
          className={`mt-0.5 text-neutral-500 text-xs leading-snug ${stacked ? "text-center" : ""}`}
          id={id + "-hint"}
        >
          {hint}
        </p>
      ) : null}
      <div
        className={`grid items-center ${stacked ? "justify-items-center gap-y-1" : "grid-cols-[minmax(0,1fr)_auto] gap-x-2"} ${hideLabel ? "" : "mt-1.5"}`}
      >
        <Fader
          {...control}
          centerZero={centerZero}
          label={railLabel ?? label + (rotary ? " dial" : " slider")}
          log={log}
          marks={marks}
          rotary={Boolean(rotary)}
          step={railStep ?? control.step}
          unit={unit}
          valueText={off ? "Off" : undefined}
        />
        <span className="inline-flex h-7 w-20 max-w-full shrink-0 items-center gap-1 border border-neutral-400 bg-white px-1.5 text-black scheme-light focus-within:border-black focus-within:outline-1 focus-within:outline-offset-1 focus-within:outline-neutral-500 pointer-coarse:h-10 pointer-coarse:w-24">
          <span className="relative min-w-0 flex-1">
            <input
              {...field}
              aria-describedby={hint ? id + "-hint" : undefined}
              aria-valuetext={off ? "Off" : undefined}
              className={
                "peer block w-full bg-transparent text-right font-mono text-xs tabular-nums caret-black outline-none [appearance:textfield] pointer-coarse:text-base [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" +
                (readout ? " text-transparent focus:text-black" : "")
              }
              enterKeyHint="done"
              id={id}
              inputMode={control.min < 0 ? undefined : control.step === 1 ? "numeric" : "decimal"}
              onFocus={selectNumber}
              ref={inputRef}
              type="number"
            />
            {readout ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-end overflow-hidden font-mono text-xs peer-focus:invisible pointer-coarse:text-base"
              >
                {readout}
              </span>
            ) : null}
          </span>
          {unit && !off ? (
            <span aria-hidden="true" className="shrink-0 text-neutral-600 text-xs">
              {unit}
            </span>
          ) : null}
        </span>
        {centerZero ? (
          <span
            aria-hidden="true"
            className="mx-1.5 grid grid-cols-3 font-mono text-neutral-500 text-xs tabular-nums"
          >
            <span>−{Math.abs(control.min)}</span>
            <span className="text-center text-black">0</span>
            <span className="text-right">+{control.max}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
};

export { FaderField };
