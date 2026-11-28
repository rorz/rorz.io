interface Point {
  x: number;
  y: number;
}
const pinchFrom = (fingers: Iterable<Point>) => {
  const [a, b] = fingers;
  if (!(a && b)) {
    return;
  }
  return {
    distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    mid: {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    },
  };
};
interface Viewport {
  start: number;
  end: number;
}
const bounds = (length: number, start: number, span: number): Viewport => {
  const width = Math.min(length, Math.max(32, Math.round(span)));
  const from = Math.min(length - width, Math.max(0, Math.round(start)));
  return {
    end: from + width,
    start: from,
  };
};
const anchored = (
  length: number,
  view: Viewport,
  requested: number,
  {
    from,
    to = from,
  }: {
    from: number;
    to?: number;
  },
) => {
  const width = bounds(length, 0, requested).end;
  const anchor = view.start + (view.end - view.start) * from;
  return bounds(length, anchor - width * to, width);
};

export { anchored, bounds, type Point, pinchFrom, type Viewport };
