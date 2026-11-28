import type { AudioSample } from "./audio/samples.ts";
import { SampleLinks } from "./sample-links.tsx";

const Intro = ({
  active,
  browse,
  dragging,
  onSample,
}: {
  active: string | undefined;
  browse: () => void;
  dragging: boolean;
  onSample: (sample: AudioSample) => void;
}) => (
  <section
    aria-label="About PaulStretch"
    className="grid items-center gap-4 border-black border-b px-4 py-5 sm:grid-cols-5 sm:gap-6 sm:px-5 md:py-7 lg:gap-12 lg:px-8"
  >
    <div className="max-w-prose sm:col-span-3">
      <h1 className="font-mono text-xl font-semibold tracking-tight md:text-2xl">
        PaulStretch editor
      </h1>
      <p className="mt-2 text-sm leading-relaxed">
        At 8×, a one-second piano note lasts eight seconds at the same pitch. PaulStretch moves
        slowly through overlapping slices of the recording. It keeps the strength of each frequency,
        randomises its phase, and blends the slices back together.
      </p>
      <p className="mt-2 text-neutral-600 text-xs">
        Shape the sound as it plays, then export a WAV.
      </p>
      <SampleLinks active={active} open={onSample} />
    </div>
    <button
      aria-label="Open audio file"
      className={
        "group flex min-h-24 w-full items-center gap-4 border border-dashed px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 sm:col-span-2 lg:min-h-28 " +
        (dragging
          ? "border-black bg-black text-white"
          : "border-neutral-400 bg-neutral-50 hover:border-black hover:bg-white")
      }
      onClick={browse}
      type="button"
    >
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center border-current border-b font-mono text-2xl leading-none"
      >
        ↓
      </span>
      <span className="flex flex-col gap-1">
        <strong className="font-mono text-sm font-semibold">
          {dragging ? "Release to open" : "Drop an audio file here"}
        </strong>
        <span className="text-xs underline underline-offset-2">or choose a file…</span>
      </span>
    </button>
  </section>
);

export { Intro };
