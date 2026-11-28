import type { MouseEvent } from "react";
import { type AudioSample, samples } from "./audio/samples.ts";

const SampleLinks = ({
  active,
  open,
}: {
  active: string | undefined;
  open: (sample: AudioSample) => void;
}) => {
  const choose = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const sample = samples.find((entry) => entry.url === event.currentTarget.pathname);
    if (sample) {
      event.preventDefault();
      open(sample);
    }
  };
  return (
    <nav
      aria-label="Examples"
      className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1.5 font-mono text-xs"
    >
      <span aria-hidden="true" className="text-neutral-500">
        Examples:
      </span>
      {samples.map((sample) => (
        <a
          aria-current={active === sample.url ? "true" : undefined}
          className="whitespace-nowrap text-neutral-600 underline decoration-neutral-400 underline-offset-2 hover:text-black hover:decoration-black focus-visible:outline-1 aria-current:font-semibold aria-current:text-black"
          href={sample.url}
          key={sample.url}
          onClick={choose}
        >
          {sample.name}
        </a>
      ))}
    </nav>
  );
};

export { SampleLinks };
