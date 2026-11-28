import { useState } from "react";
import type { PlaybackControls } from "../audio/timeline.ts";
import type { Source } from "../audio/use-source.ts";
import { OutputSpectrum } from "./output-spectrum.tsx";
import { Plot } from "./plot.tsx";
import type { Viewport } from "./viewport.ts";
import { Zoom } from "./zoom.tsx";

interface ScopeProps {
  frame: number;
  onSeek: (frame: number) => void;
  onSelect: (region: Viewport) => void;
  source: Source;
  analysers: () => AnalyserNode[] | undefined;
  controls: PlaybackControls;
  playing: boolean;
  onClear: () => void;
}
const Scope = ({
  frame,
  onSeek,
  onSelect,
  source,
  analysers,
  controls,
  playing,
  onClear,
}: ScopeProps) => {
  const { length } = source.buffer;
  const [view, setView] = useState<Viewport>({
    end: length,
    start: 0,
  });
  const region = controls.settings;
  return (
    <section aria-label="Audio editor" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-2 bg-black px-3 py-2 font-mono text-white text-xs">
        <h2>Waveform</h2>
      </div>
      <div className="flex min-h-0 flex-1 flex-col bg-black">
        <Plot
          factor={region.factor}
          frame={frame}
          freeze={controls.freeze}
          onClear={onClear}
          onSeek={onSeek}
          onSelect={onSelect}
          onView={setView}
          region={region}
          source={source}
          view={view}
        />
      </div>
      <OutputSpectrum
        analysers={analysers}
        controls={controls}
        cursor={playing ? null : Math.round(frame)}
        source={source}
      />
      <Zoom frame={frame} onView={setView} region={region} source={source} view={view} />
      <p className="px-3 pb-2 text-neutral-500 text-sm leading-none">
        <small className="hidden pointer-fine:inline">
          Click to seek · Drag to select · Scroll to pan · Pinch to zoom
        </small>
        <small className="pointer-fine:hidden">
          Tap to seek · Drag to select · Two fingers to pan or zoom
        </small>
      </p>
    </section>
  );
};

export { Scope };
