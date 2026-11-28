import { memo, useLayoutEffect, useRef } from "react";
import { clock } from "./format.ts";

// Three revolutions leave room to roll in either direction from any digit.
const wheel = Array.from(
  {
    length: 30,
  },
  (_, i) => i % 10,
).join("\n");
const modulo = (n: number) => ((n % 10) + 10) % 10;
const offset = (row: number) => `translateY(-${row}em)`;
interface Roll {
  animation: Animation;
  from: number;
  to: number;
}
interface TickerProps {
  value: number;
  text: string;
  integerTemplate: string;
  animateOn?: number | undefined;
}

const NumberTicker = memo(function RollingDigits({
  value,
  text,
  integerTemplate,
  animateOn,
}: TickerProps) {
  const dot = text.indexOf(".");
  const radix = dot < 0 ? text.length : dot;
  const padding = Math.max(0, integerTemplate.length - radix);
  const previous = useRef({
    animateOn,
    radix,
    text,
    value,
  });
  const root = useRef<HTMLSpanElement>(null);
  const rolls = useRef(new WeakMap<HTMLElement, Roll>());
  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = {
      animateOn,
      radix,
      text,
      value,
    };
    if (!root.current || text === old.text) {
      return;
    }
    const animate =
      (animateOn === undefined || animateOn !== old.animateOn) &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const strip of root.current.querySelectorAll<HTMLElement>("[data-place]")) {
      const place = Number(strip.dataset.place);
      const digit = Number(text[radix + place]) || 0;
      const before = Number(old.text[old.radix + place]) || 0;
      if (digit === before) {
        continue;
      }
      const active = rolls.current.get(strip);
      let position = before;
      if (active && active.animation.playState !== "finished") {
        const progress = active.animation.effect?.getComputedTiming().progress ?? 0;
        position = active.from + (active.to - active.from) * progress;
        active.animation.cancel();
      }
      if (animate) {
        const from = 10 + modulo(position);
        const to = value > old.value ? from + modulo(digit - from) : from - modulo(from - digit);
        const animation = strip.animate(
          [
            {
              transform: offset(from),
            },
            {
              transform: offset(to),
            },
          ],
          {
            duration: 310,
            easing: "cubic-bezier(.22,.76,.24,1)",
          },
        );
        rolls.current.set(strip, {
          animation,
          from,
          to,
        });
      } else {
        rolls.current.delete(strip);
      }
    }
  }, [
    value,
    text,
    radix,
    animateOn,
  ]);
  return (
    <span className="inline-flex items-center align-baseline font-mono leading-none tabular-nums">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-center select-none" ref={root}>
        {Array.from(" ".repeat(padding) + text, (char, i) => {
          const place = i - radix - padding;
          const empty = char === " ";
          const glyph = empty ? (integerTemplate[integerTemplate.length + place] ?? "0") : char;
          const visibility =
            "motion-safe:transition-opacity motion-safe:duration-300" + (empty ? " opacity-0" : "");
          return glyph >= "0" && glyph <= "9" ? (
            <span
              className={
                "relative inline-block h-[1em] w-[1ch] shrink-0 overflow-hidden " + visibility
              }
              key={place}
            >
              <span
                className="absolute inset-x-0 top-0 block whitespace-pre leading-none after:content-[attr(data-wheel)]"
                data-place={place}
                data-wheel={wheel}
                style={{
                  transform: offset(10 + Number(char)),
                }}
              />
            </span>
          ) : (
            <span className={visibility} key={place}>
              {glyph}
            </span>
          );
        })}
      </span>
    </span>
  );
});
const TimeTicker = ({
  seconds,
  maxSeconds,
  animateOn,
}: {
  seconds: number;
  maxSeconds: number;
  animateOn?: number;
}) => (
  <NumberTicker
    animateOn={animateOn}
    integerTemplate={clock(maxSeconds)}
    text={clock(seconds, true)}
    value={Math.floor(seconds * 10 + 1e-7)}
  />
);

export { NumberTicker, TimeTicker };
