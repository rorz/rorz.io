import { Almanac } from "@rorz/almanac";
import placements from "../../research/best/placements.json" with { type: "json" };
import { enclosingCircle } from "../packing/enclosure.ts";

const circle = enclosingCircle(placements);
const diameter = 2 * circle.radius;

const packingIcon = (
  <span aria-hidden={true} className="relative size-6 shrink-0">
    <span className="absolute top-0 left-0 size-12 origin-top-left scale-50 rounded-full outline outline-zinc-500">
      {placements.map(({ x, y, theta }) => (
        <span
          className="absolute origin-left rounded-r-full border border-black bg-zinc-200 first:bg-red-500"
          key={`${x},${y}`}
          style={{
            height: `${200 / diameter}%`,
            left: `${(0.5 + (x - circle.x) / diameter) * 100}%`,
            top: `${(0.5 - (y - circle.y) / diameter) * 100}%`,
            transform: `translateY(-50%) rotate(${-theta}rad)`,
            width: `${100 / diameter}%`,
          }}
        />
      ))}
    </span>
  </span>
);

const HomeView = () => (
  <Almanac
    current="puzzles.rorz.io"
    pageIcons={{
      "/semicircle-packing": packingIcon,
    }}
  />
);

export { HomeView };
