import { expect, test } from "bun:test";
import { nextChoice, snapControl } from "./control-value.ts";
import { signed } from "./format.ts";

test("pitch scrubbing displays one-cent changes cleanly across zero and octaves", () => {
  expect(signed(3 + 28 / 100)).toBe("+3.28");
  expect(signed(-12 + 1 / 100)).toBe("-11.99");
  expect(signed(-1 + 99 / 100)).toBe("-0.01");
  expect(signed(-1 + 100 / 100)).toBe("0");
});

test("typed and nudged settings snap to the same decimal grid, including halfway values", () => {
  const gain = {
    max: 12,
    min: -48,
    step: 0.1,
    value: 0,
  } as const;
  expect(snapControl(-3.25, gain)).toBe(-3.2);
  expect(snapControl(0.1499, gain)).toBe(0.1);
  let n = -0.3;
  for (let i = 0; i < 3; i++) {
    n = snapControl(n + gain.step, gain);
  }
  expect(n).toBe(0);
  expect(
    snapControl(23.7, {
      ...gain,
      max: 24,
      step: 1,
    }),
  ).toBe(24);
  expect(
    snapControl(1.005, {
      ...gain,
      min: 1,
      step: 0.01,
    }),
  ).toBe(1.01);
  expect(
    snapControl(2.749, {
      ...gain,
      min: 1,
      step: 0.01,
    }),
  ).toBe(2.75);
});

test("empty drafts restore the last setting and edits can reach an off-grid upper limit", () => {
  const range = {
    max: 5512.5,
    min: 41,
    step: 1,
    value: 440,
  } as const;
  expect(snapControl(Number.NaN, range)).toBe(440);
  expect(snapControl(Number.POSITIVE_INFINITY, range)).toBe(440);
  expect(snapControl(-100, range)).toBe(41);
  expect(snapControl(5512.2, range)).toBe(5512);
  expect(snapControl(5512.5, range)).toBe(5512.5);
  expect(snapControl(6000, range)).toBe(5512.5);
});

test("FFT edits land on supported windows and one arrow advances exactly one window", () => {
  const choices = [
    21,
    43,
    85,
    171,
    341,
    683,
    1365,
  ];
  const range = {
    choices,
    max: 1365,
    min: 21,
    step: 1,
    value: 171,
  } as const;
  expect(snapControl(190, range)).toBe(171);
  expect(snapControl(256, range)).toBe(341);
  expect(nextChoice(choices, 171, -1)).toBe(85);
  expect(nextChoice(choices, 171, 1)).toBe(341);
  expect(nextChoice(choices, 683, 10)).toBe(1365);
});
