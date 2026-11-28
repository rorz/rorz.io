import { expect, test } from "bun:test";
import { defaults } from "./effects.ts";
import { nextBlock, sourceFrame } from "./timeline.ts";

const settings = {
  effects: defaults(48_000),
  end: 48_000,
  factor: 8,
  size: 8192,
  start: 0,
};
test("live changes keep the source clock continuous and crossfade from the old settings at the boundary", () => {
  const before = {
    loop: false,
    offset: 32_000,
    settings,
  };
  const changed = {
    ...settings,
    effects: {
      ...settings.effects,
      highCut: 2000,
      pitch: 12,
    },
    factor: 3.5,
    size: 4096,
  };
  const first = nextBlock(
    before,
    {
      freeze: false,
      loop: false,
      settings: changed,
    },
    1200,
  );
  expect(first.previous).toBe(before);
  expect(sourceFrame(first.slice)).toBe(sourceFrame(before));
  expect(sourceFrame(first.next)).toBeCloseTo(4000 + 1200 / 3.5, 6);
  const following = nextBlock(
    first.next,
    {
      freeze: false,
      loop: false,
      settings: changed,
    },
    1200,
  );
  expect(following.previous).toBeUndefined();
  expect(following.slice.offset).toBe(first.slice.offset + first.count);
});
test("freeze advances synthesis while holding its source, then releases from the held frame", () => {
  const before = {
    loop: false,
    offset: 32_000,
    settings,
  };
  const controls = {
    freeze: true,
    loop: false,
    settings,
  };
  const frozen = nextBlock(before, controls, 1200);
  const later = nextBlock(frozen.next, controls, 1200);
  expect(later.slice.offset).toBe(frozen.slice.offset + 1200);
  expect(sourceFrame(later.next)).toBe(4000);
  const released = nextBlock(
    later.next,
    {
      ...controls,
      freeze: false,
    },
    1200,
  );
  expect(released.slice.hold).toBeUndefined();
  expect(sourceFrame(released.slice)).toBe(4000);
  expect(sourceFrame(released.next)).toBe(4150);
});
test("a loop shorter than an audio block wraps the cursor exactly; disabling looping emits only the remaining frames", () => {
  const short = {
    ...settings,
    end: 13,
    factor: 2,
    start: 10,
  };
  const first = nextBlock(
    {
      loop: true,
      offset: 4,
      settings: short,
    },
    {
      freeze: false,
      loop: true,
      settings: short,
    },
    17,
  );
  expect(first.count).toBe(17);
  expect(sourceFrame(first.next)).toBe(11.5);
  const last = nextBlock(
    first.next,
    {
      freeze: false,
      loop: false,
      settings: short,
    },
    17,
  );
  expect(last.count).toBe(3);
  expect(sourceFrame(last.next)).toBe(13);
});
