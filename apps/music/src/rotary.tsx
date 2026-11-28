import { type InputHTMLAttributes, type PointerEvent, useRef } from "react";

const arc = "M8.69 31.31a16 16 0 1 1 22.62 0";
const Rotary = ({
  position,
  neutral,
  move,
  input,
}: {
  position: number;
  neutral: number | undefined;
  move: (fraction: number) => void;
  input: InputHTMLAttributes<HTMLInputElement>;
}) => {
  const drag = useRef<{
    id: number;
    y: number;
    fraction: number;
  } | null>(null);
  const down = (event: PointerEvent<HTMLInputElement>) => {
    if (event.button !== 0 || drag.current) {
      return;
    }
    event.preventDefault();
    event.currentTarget.focus({
      preventScroll: true,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      fraction: position,
      id: event.pointerId,
      y: event.clientY,
    };
  };
  const turn = (event: PointerEvent<HTMLInputElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) {
      return;
    }
    const travel = event.shiftKey ? 1200 : 150;
    current.fraction = Math.min(
      1,
      Math.max(0, current.fraction + (current.y - event.clientY) / travel),
    );
    current.y = event.clientY;
    move(current.fraction);
  };
  const up = (event: PointerEvent<HTMLInputElement>) => {
    if (drag.current?.id === event.pointerId) {
      drag.current = null;
    }
  };
  return (
    <span className="group relative grid size-11 place-items-center has-focus-visible:outline-1">
      <svg aria-hidden="true" className="size-10" fill="none" viewBox="0 0 40 40">
        <path className="stroke-neutral-300" d={arc} strokeWidth={2} />
        <path
          className="stroke-black group-active:stroke-red-600"
          d={arc}
          pathLength={1}
          strokeDasharray={`${Math.abs(position - (neutral ?? 0))} 1`}
          strokeDashoffset={-Math.min(position, neutral ?? 0)}
          strokeWidth={2}
        />
        {neutral === undefined ? null : (
          <path
            className="stroke-neutral-600"
            d="M20 1v4"
            transform={`rotate(${270 * neutral - 135} 20 20)`}
          />
        )}
        <circle className="fill-white stroke-neutral-400" cx={20} cy={20} r={11} />
        <path
          className="stroke-black"
          d="M20 19v-8"
          strokeWidth={2}
          transform={`rotate(${270 * position - 135} 20 20)`}
        />
      </svg>
      <input
        {...input}
        aria-orientation="vertical"
        className="absolute inset-0 m-0 size-full cursor-ns-resize touch-none opacity-0"
        onLostPointerCapture={up}
        onPointerCancel={up}
        onPointerDown={down}
        onPointerMove={turn}
        onPointerUp={up}
        title="Drag up or down. Shift for fine adjustment. Double-click to reset."
        type="range"
      />
    </span>
  );
};

export { Rotary };
