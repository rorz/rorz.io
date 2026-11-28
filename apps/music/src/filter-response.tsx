import { memo } from "react";
import { type Effects, filterGain } from "./audio/effects.ts";

const FilterResponse = memo(function ResponseCurve({
  lowCut,
  highCut,
  tilt,
  nyquist,
}: Pick<Effects, "lowCut" | "highCut" | "tilt"> & {
  nyquist: number;
}) {
  const filter = {
    highCut,
    lowCut,
    tilt,
  };
  const width = 200;
  const bottom = 42;
  const y = (db: number) => Math.min(bottom, Math.max(0, 15 - db * 0.8));
  const points = Array.from(
    {
      length: width + 1,
    },
    (_, x) => {
      const hz = 20 * (nyquist / 20) ** (x / width);
      return x + "," + y(20 * Math.log10(filterGain(filter, hz, nyquist))).toFixed(2);
    },
  ).join(" ");
  return (
    <svg
      aria-label="Filter frequency response"
      className="block w-full bg-neutral-50"
      role="img"
      viewBox="0 0 200 56"
    >
      <title>Filter frequency response</title>
      <path className="stroke-neutral-300" d={`M0 ${y(0)}H${width}`} strokeDasharray="2 2" />
      {[
        100,
        1000,
        10_000,
      ]
        .filter((hz) => hz < nyquist)
        .map((hz) => {
          const x = (width * Math.log(hz / 20)) / Math.log(nyquist / 20);
          return (
            <g key={hz}>
              <path className="stroke-neutral-200" d={`M${x} 0V${bottom}`} />
              <text
                className="fill-neutral-500 font-mono"
                fontSize={8}
                textAnchor="middle"
                x={x}
                y={52}
              >
                {hz >= 1000 ? hz / 1000 + "k" : String(hz)}
              </text>
            </g>
          );
        })}
      <polyline
        className="fill-none stroke-black"
        points={points}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
});

export { FilterResponse };
