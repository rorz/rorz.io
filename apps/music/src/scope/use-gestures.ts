import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { anchored, bounds, type Point, pinchFrom, type Viewport } from "./viewport.ts";

interface GestureOptions {
  length: number;
  view: Viewport;
  onView: (v: Viewport) => void;
  onSeek: (frame: number) => void;
  onSelect: (region: Viewport) => void;
}
interface Motion {
  kind: "pan" | "select" | "pinch";
  start: Point;
  base: Viewport;
  distance: number;
  moved: boolean;
}
const useGestures = (options: GestureOptions) => {
  const input = useRef<HTMLInputElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const live = useRef(options);
  useLayoutEffect(() => {
    live.current = options;
  });
  const [hover, setHover] = useState<number | null>(null);
  const [drag, setDrag] = useState<Viewport | null>(null);
  useEffect(() => {
    const el = surface.current;
    if (!el) {
      return;
    }
    const fingers = new Map<number, Point>();
    let motion: Motion | undefined;
    let safari:
      | {
          view: Viewport;
          at: number;
        }
      | undefined;
    const fraction = (x: number) => {
      const rect = el.getBoundingClientRect();
      return Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    };
    const frameAt = (view: Viewport, x: number) =>
      Math.round(view.start + fraction(x) * (view.end - view.start));
    const set = (v: Viewport) => {
      live.current = {
        ...live.current,
        view: v,
      };
      live.current.onView(v);
    };
    const selection = (base: Viewport, x: number, to: number) => {
      const a = frameAt(base, x),
        b = frameAt(base, to);
      return {
        end: Math.max(a, b),
        start: Math.min(a, b),
      };
    };
    const beginPinch = () => {
      const two = pinchFrom(fingers.values());
      if (!two) {
        return false;
      }
      safari = undefined;
      motion = {
        base: live.current.view,
        distance: two.distance,
        kind: "pinch",
        moved: true,
        start: two.mid,
      };
      setDrag(null);
      setHover(null);
      return true;
    };
    const down = (e: PointerEvent) => {
      if (e.button > 1) {
        return;
      }
      e.preventDefault();
      input.current?.focus({
        preventScroll: true,
      });
      el.setPointerCapture(e.pointerId);
      const point = {
        x: e.clientX,
        y: e.clientY,
      };
      fingers.set(e.pointerId, point);
      if (fingers.size > 2 || beginPinch()) {
        return;
      }
      motion = {
        base: live.current.view,
        distance: 0,
        kind: e.button === 1 || e.shiftKey ? "pan" : "select",
        moved: false,
        start: point,
      };
    };
    const move = (e: PointerEvent) => {
      if (!(motion && fingers.has(e.pointerId))) {
        if (e.pointerType === "mouse" && e.target instanceof Node && el.contains(e.target)) {
          setHover(frameAt(live.current.view, e.clientX));
        }
        return;
      }
      fingers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
      });
      const { base, start } = motion;
      const span = base.end - base.start;
      const two = pinchFrom(fingers.values());
      if (motion.kind === "pinch" && two) {
        set(
          anchored(live.current.length, base, (span * motion.distance) / two.distance, {
            from: fraction(start.x),
            to: fraction(two.mid.x),
          }),
        );
        return;
      }
      if (!motion.moved && Math.abs(e.clientX - start.x) < 4) {
        return;
      }
      motion.moved = true;
      if (motion.kind === "pan") {
        set(
          bounds(
            live.current.length,
            base.start + ((start.x - e.clientX) * span) / el.getBoundingClientRect().width,
            span,
          ),
        );
      } else if (motion.kind === "select") {
        setDrag(selection(base, start.x, e.clientX));
        setHover(frameAt(base, e.clientX));
      }
    };
    const finish = (e: PointerEvent) => {
      if (!fingers.has(e.pointerId)) {
        return;
      }
      fingers.delete(e.pointerId);
      if (e.type === "pointerup" && motion) {
        // A short touch swipe can be delivered with just a down and an up.
        const dragged = motion.moved || Math.abs(e.clientX - motion.start.x) >= 4;
        if (motion.kind === "select" && dragged) {
          const region = selection(motion.base, motion.start.x, e.clientX);
          if (region.end > region.start) {
            live.current.onSelect(region);
          }
        } else if (!dragged && e.button === 0) {
          live.current.onSeek(frameAt(live.current.view, e.clientX));
        }
      }
      if (beginPinch()) {
        return;
      }
      const [remaining] = fingers.values();
      motion = remaining
        ? {
            base: live.current.view,
            distance: 0,
            kind: "pan",
            moved: true,
            start: remaining,
          }
        : undefined;
      setHover(null);
      setDrag(null);
    };
    const leave = () => {
      if (!motion) {
        setHover(null);
      }
    };
    const wheel = (e: WheelEvent) => {
      const { length, view } = live.current;
      const w = el.getBoundingClientRect().width;
      const pixels = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? w : 1;
      const span = view.end - view.start;
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (!safari) {
          set(
            anchored(
              length,
              view,
              span * Math.exp(Math.max(-2, Math.min(2, e.deltaY * pixels * 0.012))),
              {
                from: fraction(e.clientX),
              },
            ),
          );
        }
      } else if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        set(bounds(length, view.start + ((e.deltaX || e.deltaY) * pixels * span) / w, span));
      }
    };
    const gesture = (event: Event) => {
      const e = event as Event & {
        scale: number;
        clientX: number;
      };
      e.preventDefault();
      if (fingers.size >= 2) {
        return;
      }
      if (e.type === "gesturestart") {
        safari = {
          at: fraction(e.clientX),
          view: live.current.view,
        };
      }
      if (e.type === "gesturechange" && safari && e.scale > 0) {
        set(
          anchored(
            live.current.length,
            safari.view,
            (safari.view.end - safari.view.start) / e.scale,
            {
              from: safari.at,
              to: fraction(e.clientX),
            },
          ),
        );
      }
      if (e.type === "gestureend") {
        safari = undefined;
      }
    };
    const ctl = new AbortController();
    const opts = {
      passive: false,
      signal: ctl.signal,
    };
    el.addEventListener("pointerdown", down, opts);
    // Some native gestures release pointer capture before the final move or up.
    globalThis.addEventListener("pointermove", move, opts);
    globalThis.addEventListener("pointerup", finish, opts);
    globalThis.addEventListener("pointercancel", finish, opts);
    const resetGesture = () => {
      fingers.clear();
      safari = undefined;
      motion = undefined;
      setDrag(null);
      setHover(null);
    };
    globalThis.addEventListener("blur", resetGesture, opts);
    globalThis.addEventListener(
      "keydown",
      (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          resetGesture();
        }
      },
      opts,
    );
    el.addEventListener("pointerleave", leave, opts);
    el.addEventListener("wheel", wheel, opts);
    for (const name of [
      "gesturestart",
      "gesturechange",
      "gestureend",
    ]) {
      el.addEventListener(name, gesture, opts);
    }
    return () => ctl.abort();
  }, []);
  return {
    drag,
    hover,
    input,
    surface,
  };
};

export { useGestures };
