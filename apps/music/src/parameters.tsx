import { type ChangeEvent, useState } from "react";
import { defaults, type Effects } from "./audio/effects.ts";
import { defaultWindowSize, outputFrames, type StretchSettings } from "./audio/stretch.ts";
import type { Source } from "./audio/use-source.ts";
import { type Depth, dataSize } from "./audio/wav.ts";
import { Band } from "./control.tsx";
import { help } from "./control-help.ts";
import { FaderField } from "./fader-field.tsx";
import { FilterResponse } from "./filter-response.tsx";
import { fileSize, khz, signed } from "./format.ts";
import { Info } from "./info.tsx";
import { Sidebar } from "./sidebar.tsx";
import { StretchControl } from "./stretch-control.tsx";

interface ParametersProps {
  depth: Depth;
  onDepth: (depth: Depth) => void;
  onChange: (patch: Partial<StretchSettings>) => void;
  settings: StretchSettings;
  source: Source;
}
const windowSizes = [
  1024,
  2048,
  4096,
  defaultWindowSize,
  16_384,
  32_768,
  65_536,
] as const;
const gainMarks = [
  -48,
  -24,
  -12,
  -6,
  0,
  3,
  6,
  12,
];
const Parameters = ({ depth, onDepth, onChange, settings, source }: ParametersProps) => {
  const [expanded, setExpanded] = useState<string[]>([
    "Stretch",
  ]);
  const accordion = {
    expanded,
    toggle: (title: string) =>
      setExpanded((current) =>
        current.includes(title)
          ? current.filter((item) => item !== title)
          : [
              ...current,
              title,
            ],
      ),
  };
  const { factor, size, effects } = settings;
  const { sampleRate: rate, numberOfChannels } = source.buffer;
  const nyquist = rate / 2;
  const initial = defaults(rate);
  const fx = (key: keyof Effects) => ({
    ...help[key],
    change: (value: number) =>
      onChange({
        effects: {
          ...effects,
          [key]: value,
        },
      }),
    resetValue: initial[key],
    value: effects[key],
  });
  const changeFactor = (n: number) =>
    onChange({
      factor: n,
    });
  const milliseconds = (frames: number) => Math.round((frames / rate) * 1000);
  const windowLengths = windowSizes.map(milliseconds);
  const changeWindow = (ms: number) => {
    const next = windowSizes[windowLengths.indexOf(ms)];
    if (next !== undefined) {
      onChange({
        size: next,
      });
    }
  };
  const changeDepth = (event: ChangeEvent<HTMLSelectElement>) =>
    onDepth(Number(event.currentTarget.value) as Depth);
  const select = "mt-1 block w-full border border-black bg-white px-1.5 py-1 font-mono text-xs";
  return (
    <Sidebar>
      <Band
        {...accordion}
        primary={true}
        title="Stretch"
        value={expanded.includes("Stretch") ? null : factor + "×"}
      >
        <StretchControl change={changeFactor} value={factor} />
      </Band>
      <Band {...accordion} title="Texture" value={milliseconds(size) + " ms"}>
        <FaderField
          change={changeWindow}
          choices={windowLengths}
          hint="Shorter follows drum hits. Longer separates close pitches."
          info={`Each slice spans ${size.toLocaleString("en-US")} samples at ${khz(rate)}. Each stop doubles the window. At 1×, the editor uses it only when a spectral effect or Freeze is active.`}
          label="Window length"
          max={milliseconds(windowSizes[6])}
          min={milliseconds(windowSizes[0])}
          resetValue={milliseconds(defaultWindowSize)}
          step={1}
          unit="ms"
          value={milliseconds(size)}
        />
        <FaderField {...fx("spread")} label="Spectral blur" max={100} min={0} step={1} unit="%" />
        <FaderField {...fx("tone")} label="Noise ↔ tone" max={100} min={-100} step={1} unit="%" />
        <FaderField
          {...fx("shift")}
          label="Frequency shift"
          max={1000}
          min={-1000}
          step={1}
          unit="Hz"
        />
      </Band>
      <Band
        {...accordion}
        title="Harmonic Filter"
        value={effects.harmonics ? effects.harmonics + "%" : "OFF"}
      >
        <FaderField
          {...fx("harmonics")}
          label="Filter mix"
          max={100}
          min={0}
          offAtZero={true}
          step={1}
          unit="%"
        />
        <fieldset
          aria-label="Harmonic tuning"
          className="min-w-0 space-y-5 disabled:opacity-45"
          disabled={effects.harmonics === 0}
        >
          <FaderField
            {...fx("fundamental")}
            label="Base pitch"
            log={true}
            max={2000}
            min={25}
            step={1}
            unit="Hz"
          />
          <FaderField {...fx("partials")} label="Harmonic count" max={64} min={1} step={1} />
          <FaderField {...fx("bandwidth")} label="Bandwidth" max={200} min={5} step={1} unit="ct" />
        </fieldset>
      </Band>
      <Band
        {...accordion}
        title="EQ"
        value={
          effects.lowCut === 0 && effects.highCut === nyquist && effects.tilt === 0
            ? "Full band"
            : "Active"
        }
      >
        <FilterResponse
          highCut={effects.highCut}
          lowCut={effects.lowCut}
          nyquist={nyquist}
          tilt={effects.tilt}
        />
        <div className="grid grid-cols-2 gap-2">
          <FaderField
            {...fx("lowCut")}
            label="Low cut"
            log={true}
            max={Math.min(10_000, effects.highCut - 1)}
            min={0}
            rotary="stacked"
            step={1}
            unit="Hz"
          />
          <FaderField
            {...fx("highCut")}
            label="High cut"
            log={true}
            max={nyquist}
            min={Math.max(effects.lowCut + 1, 40)}
            rotary="stacked"
            step={1}
            unit="Hz"
          />
        </div>
        <FaderField
          {...fx("tilt")}
          label="Spectral tilt"
          max={6}
          min={-6}
          rotary="inline"
          step={0.1}
          unit="dB/oct"
        />
      </Band>
      <Band
        {...accordion}
        title="Pitch"
        value={signed(effects.pitch + effects.cents / 100) + " st"}
      >
        <FaderField {...fx("pitch")} label="Transpose" max={24} min={-24} step={1} unit="st" />
        <FaderField
          {...fx("cents")}
          label="Fine tune"
          max={100}
          min={-100}
          rotary="inline"
          step={1}
          unit="ct"
        />
      </Band>
      <Band {...accordion} title="Output" value={signed(effects.gain) + " dB"}>
        <FaderField
          {...fx("gain")}
          centerZero={true}
          label="Gain"
          marks={gainMarks}
          max={12}
          min={-48}
          step={0.1}
          unit="dB"
        />
        {numberOfChannels === 2 ? (
          <FaderField
            {...fx("width")}
            label="Stereo width"
            max={200}
            min={0}
            rotary="inline"
            step={1}
            unit="%"
          />
        ) : null}
        <div className="text-xs">
          <div className="flex items-center gap-1.5">
            WAV bit depth
            <Info
              label="WAV bit depth"
              text="16-bit PCM makes the smallest file. 24-bit PCM stores quieter detail. 32-bit float also preserves peaks above 0 dB for further editing."
            />
          </div>
          <select
            aria-label="WAV bit depth"
            className={select}
            onChange={changeDepth}
            value={depth}
          >
            <option value={16}>16-bit PCM</option>
            <option value={24}>24-bit PCM</option>
            <option value={32}>32-bit float</option>
          </select>
        </div>
        <p className="font-mono text-neutral-600 text-xs">
          {khz(rate)} · {fileSize(dataSize(outputFrames(settings), numberOfChannels, depth))}
        </p>
      </Band>
    </Sidebar>
  );
};

export { Parameters };
