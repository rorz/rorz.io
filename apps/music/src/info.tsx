import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

const Info = ({ label, text }: { label: string; text: string }) => {
  const id = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const pinned = useRef<boolean>(false);
  const timer = useRef<ReturnType<typeof globalThis.setTimeout> | undefined>(undefined);
  const [at, setAt] = useState<{
    left: number;
    top: number;
  } | null>(null);
  const keep = () => globalThis.clearTimeout(timer.current);
  const close = () => {
    keep();
    pinned.current = false;
    setAt(null);
  };
  const show = () => {
    keep();
    const rect = anchor.current?.getBoundingClientRect();
    if (rect) {
      setAt({
        left: Math.max(8, Math.min(innerWidth - 248, rect.left)),
        top: rect.bottom + 7,
      });
    }
  };
  const leave = () => {
    if (!pinned.current) {
      timer.current = globalThis.setTimeout(close, 140);
    }
  };
  const pin = () => {
    if (pinned.current) {
      close();
    } else {
      pinned.current = true;
      show();
    }
  };
  const visible = at !== null;
  useEffect(() => {
    if (!visible) {
      return;
    }
    const dismiss = (event: globalThis.PointerEvent) => {
      if (
        event.target instanceof Node &&
        !anchor.current?.contains(event.target) &&
        !bubble.current?.contains(event.target)
      ) {
        pinned.current = false;
        setAt(null);
      }
    };
    const dismissOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        pinned.current = false;
        setAt(null);
      }
    };
    const reposition = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (r) {
        setAt({
          left: Math.max(8, Math.min(innerWidth - 248, r.left)),
          top: Math.max(
            6,
            Math.min(innerHeight - (bubble.current?.offsetHeight ?? 80) - 8, r.bottom + 7),
          ),
        });
      }
    };
    reposition();
    globalThis.addEventListener("keydown", dismissOnEscape);
    globalThis.addEventListener("pointerdown", dismiss);
    globalThis.addEventListener("resize", reposition);
    globalThis.addEventListener("scroll", reposition, true);
    return () => {
      globalThis.removeEventListener("keydown", dismissOnEscape);
      globalThis.removeEventListener("pointerdown", dismiss);
      globalThis.removeEventListener("resize", reposition);
      globalThis.removeEventListener("scroll", reposition, true);
    };
  }, [
    visible,
  ]);
  useEffect(() => () => globalThis.clearTimeout(timer.current), []);
  return (
    <>
      <button
        aria-describedby={visible ? id : undefined}
        aria-label={"About " + label}
        className="inline-grid size-4 shrink-0 cursor-help place-items-center rounded-full border border-neutral-400 font-serif text-neutral-600 text-xs leading-none italic hover:border-black hover:text-black"
        onBlur={close}
        onClick={pin}
        onFocus={show}
        onMouseEnter={show}
        onMouseLeave={leave}
        ref={anchor}
        type="button"
      >
        i
      </button>
      {at
        ? createPortal(
            <div
              className="fixed z-50 w-60 border border-black bg-white px-3 py-2 font-sans text-black text-xs leading-relaxed shadow-sm"
              id={id}
              onMouseEnter={keep}
              onMouseLeave={leave}
              ref={bubble}
              role="tooltip"
              style={at}
            >
              {text}
            </div>,
            document.body,
          )
        : null}
    </>
  );
};

export { Info };
