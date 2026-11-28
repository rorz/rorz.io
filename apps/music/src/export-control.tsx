import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { buttonClass } from "./buttons.ts";

const ExportControl = ({
  selected,
  saveSelection,
  saveTrack,
}: {
  selected: boolean;
  saveSelection: () => void;
  saveTrack: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const active = open && selected;
  useEffect(() => {
    if (!active) {
      return;
    }
    first.current?.focus();
    const outside = (e: Event) => {
      if (e.target instanceof Node && !root.current?.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [
    active,
  ]);
  const key = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape" && active) {
      e.preventDefault();
      setOpen(false);
      caret.current?.focus();
      return;
    }
    if (
      ![
        "ArrowDown",
        "ArrowUp",
      ].includes(e.key)
    ) {
      return;
    }
    e.preventDefault();
    if (!active) {
      setOpen(true);
      return;
    }
    const items = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [],
    );
    const i = items.findIndex((item) => item === document.activeElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };
  const toggle = () => setOpen(!open);
  const selection = () => {
    setOpen(false);
    saveSelection();
  };
  const track = () => {
    setOpen(false);
    saveTrack();
  };
  return selected ? (
    <div className="relative inline-flex" ref={root}>
      <button className={buttonClass} onClick={selection} type="button">
        Export selected (.wav)
      </button>
      <button
        aria-controls={id}
        aria-expanded={active}
        aria-haspopup="menu"
        aria-label="Export options"
        className="border border-black border-l-0 px-2 text-xs hover:bg-black hover:text-white"
        onClick={toggle}
        onKeyDown={key}
        ref={caret}
        type="button"
      >
        ▾
      </button>
      {active ? (
        <div
          aria-label="Export options"
          className="absolute top-full right-0 z-30 mt-1 w-max border border-black bg-white py-1 text-xs shadow-sm"
          id={id}
          onKeyDown={key}
          role="menu"
        >
          <button
            className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100 focus:bg-neutral-100"
            onClick={selection}
            ref={first}
            role="menuitem"
            type="button"
          >
            Export selected (.wav)
          </button>
          <button
            className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100 focus:bg-neutral-100"
            onClick={track}
            role="menuitem"
            type="button"
          >
            Export entire track (.wav)
          </button>
        </div>
      ) : null}
    </div>
  ) : (
    <button className={buttonClass} onClick={track} type="button">
      Export (.wav)
    </button>
  );
};

export { ExportControl };
