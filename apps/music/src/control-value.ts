interface NumberControl {
  min: number;
  max: number;
  step: 1 | 0.1 | 0.01;
  value: number;
  choices?: readonly number[] | undefined;
  change: (value: number) => void;
}

const snapControl = (
  raw: number,
  { min, max, step, value, choices }: Omit<NumberControl, "change">,
) => {
  if (!Number.isFinite(raw)) {
    return value;
  }
  if (raw <= min) {
    return min;
  }
  if (raw >= max) {
    return max;
  }
  if (choices) {
    return choices.reduce((near, n) => (Math.abs(raw - n) <= Math.abs(raw - near) ? n : near), min);
  }
  // Count whole ticks from the lower bound. Allow one floating-point rounding error at a half step.
  const scale = 1 / step;
  const scaled = raw * scale;
  const base = min * scale;
  const tolerance = Number.EPSILON * Math.max(1, Math.abs(base), Math.abs(scaled));
  const ticks = Math.round(scaled - base + tolerance);
  return Math.min(max, (base + ticks) / scale);
};

const nextChoice = (choices: readonly number[], current: number, steps: number) =>
  choices[Math.max(0, Math.min(choices.length - 1, choices.indexOf(current) + steps))] ?? current;

export { type NumberControl, nextChoice, snapControl };
