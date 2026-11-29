import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { defaults } from "./audio/effects.ts";
import {
  defaultStretch,
  defaultWindowSize,
  maxStretch,
  type StretchSettings,
} from "./audio/stretch.ts";
import { useExport } from "./audio/use-export.ts";
import type { Source } from "./audio/use-source.ts";
import { useTransport } from "./audio/use-transport.ts";
import type { Depth } from "./audio/wav.ts";
import { buttonClass, toggleClass } from "./buttons.ts";
import { ExportControl } from "./export-control.tsx";
import { clock, khz, timeAtFrame } from "./format.ts";
import { Parameters } from "./parameters.tsx";
import { Scope } from "./scope/scope.tsx";
import { TimeTicker } from "./ticker.tsx";
import { useShortcuts } from "./use-shortcuts.ts";

const Studio = ({
  source,
  loading,
  onDirtyChange,
}: {
  source: Source;
  loading: boolean;
  onDirtyChange: (dirty: boolean) => void;
}) => {
  const { buffer } = source;
  const rate = buffer.sampleRate;
  const [settings, setSettings] = useState<StretchSettings>(() => ({
    effects: defaults(rate),
    end: buffer.length,
    factor: defaultStretch,
    size: defaultWindowSize,
    start: 0,
  }));
  const [depth, setDepth] = useState<Depth>(24);
  const edit = useMemo(
    () =>
      JSON.stringify([
        settings,
        depth,
      ]),
    [
      settings,
      depth,
    ],
  );
  const [exported, setExported] = useState(edit);
  const dirty = edit !== exported;
  useLayoutEffect(
    () => onDirtyChange(dirty),
    [
      dirty,
      onDirtyChange,
    ],
  );
  const [original, setOriginal] = useState(false);
  const [loop, setLoop] = useState(true);
  const [freeze, setFreeze] = useState(false);
  const listening = useMemo(
    () =>
      original
        ? {
            ...settings,
            effects: defaults(rate),
            factor: 1,
          }
        : settings,
    [
      original,
      rate,
      settings,
    ],
  );
  const controls = useMemo(
    () => ({
      freeze: freeze && !original,
      loop,
      settings: listening,
    }),
    [
      freeze,
      loop,
      listening,
      original,
    ],
  );
  const { error, frame, playing, starting, seek, toggle, analysers } = useTransport(
    source,
    controls,
  );
  const wav = useExport(source, () => setExported(edit));
  const compare = useCallback(() => setOriginal((v) => !v), []);
  const toggleLoop = useCallback(() => setLoop((v) => !v), []);
  const toggleFreeze = useCallback(() => {
    setOriginal(false);
    setFreeze((v) => original || !v);
  }, [
    original,
  ]);
  const change = (patch: Partial<StretchSettings>) => {
    wav.cancel();
    setSettings((previous) => ({
      ...previous,
      ...patch,
    }));
  };
  const changeDepth = (value: Depth) => {
    wav.cancel();
    setDepth(value);
  };
  const rewind = () => seek(settings.start);
  const clearSelection = useCallback(
    () =>
      setSettings((previous) =>
        previous.start === 0 && previous.end === buffer.length
          ? previous
          : {
              ...previous,
              end: buffer.length,
              start: 0,
            },
      ),
    [
      buffer.length,
    ],
  );
  const save = () => wav.save(settings, depth);
  const saveTrack = () =>
    wav.save(
      {
        ...settings,
        end: buffer.length,
        start: 0,
      },
      depth,
    );
  useShortcuts({
    clearSelection,
    compare,
    toggle,
    toggleFreeze,
    toggleLoop,
  });
  return (
    <div className="flex flex-1 flex-col-reverse sm:flex-row sm:items-stretch">
      <Parameters
        depth={depth}
        onChange={change}
        onDepth={changeDepth}
        settings={settings}
        source={source}
      />
      <section aria-label="Transport and waveform" className="flex min-w-0 flex-1 flex-col">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-black border-b px-3 py-2">
          <div className="flex min-w-0 flex-col gap-x-3 gap-y-1 sm:flex-row sm:items-center">
            <h2 className="max-w-60 truncate font-mono text-xs font-semibold" title={source.name}>
              {loading ? "Opening audio…" : source.name}
            </h2>
            <span className="truncate font-mono text-neutral-600 text-xs">
              {buffer.numberOfChannels === 1 ? "Mono" : "Stereo"}
              {source.inputChannels > 2 ? " mix" : ""} · {khz(rate)} ·{" "}
              {clock(buffer.duration, true)}
            </span>
          </div>
          {wav.progress === null ? (
            <ExportControl
              saveSelection={save}
              saveTrack={saveTrack}
              selected={settings.start > 0 || settings.end < buffer.length}
            />
          ) : (
            <div className="flex items-center gap-2" role="status">
              <span className="font-mono text-xs">{Math.floor(wav.progress * 100)}%</span>
              <button className={buttonClass} onClick={wav.cancel} type="button">
                Cancel export
              </button>
            </div>
          )}
          {wav.message?.failed ? (
            <p className="col-span-full text-right text-red-700 text-xs" role="alert">
              {wav.message.text}
            </p>
          ) : (
            <span className="sr-only" role="status">
              {wav.message?.text}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-black border-b px-3 py-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              className="min-w-16 border border-black bg-black px-2.5 py-1 text-white text-xs hover:bg-neutral-700"
              onClick={toggle}
              title={starting ? "Cancel playback start" : "Play or pause (Space)"}
              type="button"
            >
              {starting ? "Cancel" : playing ? "Ⅱ Pause" : "▶ Play"}
            </button>
            <button
              aria-label="Return to start"
              className={buttonClass}
              onClick={rewind}
              title="Return to start"
              type="button"
            >
              |◀
            </button>
            <button
              aria-pressed={loop}
              className={toggleClass + " inline-flex items-center gap-1.5"}
              onClick={toggleLoop}
              title="Repeat the selection or the whole track (L)"
              type="button"
            >
              <svg
                aria-hidden="true"
                className={"size-3.5 shrink-0 " + (loop ? "bg-red-600 text-white" : "")}
                fill="none"
                viewBox="0 0 16 16"
              >
                <path
                  d="M3 8V4.5h9m-2-2 2 2-2 2M13 8v3.5H4m2 2-2-2 2-2"
                  stroke="currentColor"
                  strokeLinecap="square"
                  strokeWidth="1.5"
                />
              </svg>
              Loop
            </button>
            <button
              aria-label="Freeze"
              aria-pressed={freeze && !original}
              className={toggleClass + " inline-flex items-center gap-1.5"}
              onClick={toggleFreeze}
              title="Sustain the sound at the playhead during playback (F)"
              type="button"
            >
              <span
                aria-hidden="true"
                className={
                  controls.freeze
                    ? "inline-block size-2 bg-red-500"
                    : "inline-block size-2 border border-current"
                }
              />
              Freeze
            </button>
          </div>
          <span
            className="whitespace-nowrap font-mono text-xs tabular-nums"
            title={
              original
                ? "Position / duration of the full source"
                : "Position / duration of the full stretched track"
            }
          >
            <span className={playing ? "text-red-600" : ""}>
              <TimeTicker
                animateOn={listening.factor}
                maxSeconds={buffer.duration * maxStretch}
                seconds={timeAtFrame(frame, 0, listening.factor, rate)}
              />
            </span>{" "}
            /{" "}
            <TimeTicker
              maxSeconds={buffer.duration * maxStretch}
              seconds={Math.round(buffer.length * listening.factor) / rate}
            />
          </span>
        </div>
        {error ? (
          <p className="px-3 py-1 text-red-700 text-xs" role="alert">
            {error}
          </p>
        ) : null}
        <Scope
          analysers={analysers}
          controls={controls}
          frame={frame}
          onClear={clearSelection}
          onSeek={seek}
          onSelect={change}
          playing={playing}
          source={source}
        />
      </section>
    </div>
  );
};

export { Studio };
