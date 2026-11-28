import { expect, test } from "bun:test";
import { anchored, bounds } from "./viewport.ts";

test("pinching and panning together keep the same sample under the moving midpoint", () => {
  const before = {
    end: 5000,
    start: 1000,
  };
  const after = anchored(8000, before, 2000, {
    from: 0.4,
    to: 0.7,
  });
  expect(before.start + 0.4 * (before.end - before.start)).toBe(
    after.start + 0.7 * (after.end - after.start),
  );
  expect(after.end - after.start).toBe(2000);
});

test("overshooting a file edge preserves the zoom span, down to a short file", () => {
  expect(bounds(5000, 4900, 200)).toEqual({
    end: 5000,
    start: 4800,
  });
  expect(
    anchored(
      5000,
      {
        end: 5000,
        start: 0,
      },
      2,
      {
        from: 0,
      },
    ),
  ).toEqual({
    end: 32,
    start: 0,
  });
  expect(bounds(12, 100, 2)).toEqual({
    end: 12,
    start: 0,
  });
});
