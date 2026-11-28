import { type MouseEvent, useRef, useState } from "react";
import { defaultStretch, maxStretch } from "./audio/stretch.ts";
import { FaderField } from "./fader-field.tsx";
import { NumberTicker } from "./ticker.tsx";

const stops = [
  1,
  2,
  4,
  8,
  16,
  32,
  64,
  128,
  256,
  512,
  maxStretch,
];
const presets = [
  1,
  2,
  8,
  32,
  128,
];
const StretchControl = ({ value, change }: { value: number; change: (value: number) => void }) => {
  const [presetRevision, setPresetRevision] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const choosePreset = (event: MouseEvent<HTMLButtonElement>) => {
    const factor = Number(event.currentTarget.value);
    const editing = document.activeElement === field.current;
    field.current?.blur();
    setPresetRevision((revision) => revision + 1);
    // Blurring an unfinished edit can commit a different value in this same event.
    if (factor !== value || editing) {
      change(factor);
    }
  };

  return (
    <div className="space-y-1.5">
      <FaderField
        change={change}
        hideLabel={true}
        inputRef={field}
        label="Stretch multiplier"
        log={true}
        marks={stops}
        max={maxStretch}
        min={1}
        railLabel="Stretch factor"
        railStep={0.1}
        resetValue={defaultStretch}
        step={0.01}
        unit="×"
        value={value}
      >
        <NumberTicker
          animateOn={presetRevision}
          integerTemplate={String(maxStretch)}
          text={String(value)}
          value={value}
        />
      </FaderField>
      <div className="grid grid-cols-5 gap-1">
        {presets.map((factor) => (
          <button
            aria-label={`Set stretch to ${factor}×`}
            aria-pressed={factor === value}
            className="min-h-6 cursor-pointer border border-neutral-300 font-mono text-xs tabular-nums text-neutral-600 hover:border-black focus-visible:outline-2 aria-pressed:border-black aria-pressed:bg-black aria-pressed:text-white pointer-coarse:min-h-9"
            key={factor}
            onClick={choosePreset}
            type="button"
            value={factor}
          >
            {factor}×
          </button>
        ))}
      </div>
    </div>
  );
};

export { StretchControl };
