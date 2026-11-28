import { type KeyboardEvent as ReactKeyboardEvent, useEffect } from "react";

const commitOnEnter = (event: ReactKeyboardEvent<HTMLInputElement>) => {
  if (event.key === "Enter") {
    event.currentTarget.blur();
  }
};

interface Shortcuts {
  clearSelection: () => void;
  compare: () => void;
  toggle: () => void;
  toggleFreeze: () => void;
  toggleLoop: () => void;
}
const useShortcuts = ({ clearSelection, compare, toggle, toggleFreeze, toggleLoop }: Shortcuts) => {
  useEffect(() => {
    const isSpace = (e: KeyboardEvent) =>
      e.code === "Space" || e.key === " " || e.key === "Spacebar";
    const keyUp = (e: KeyboardEvent) => {
      if (isSpace(e)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    const key = (event: KeyboardEvent) => {
      if (isSpace(event)) {
        keyUp(event);
        if (!event.repeat) {
          toggle();
        }
        return;
      }
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.repeat ||
        document.querySelector("dialog:modal")
      ) {
        return;
      }
      if (event.key === "Escape") {
        clearSelection();
        return;
      }
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input,select,textarea,[contenteditable=true]")) {
        return;
      }
      if (event.code === "KeyA") {
        compare();
      }
      if (event.code === "KeyL") {
        toggleLoop();
      }
      if (event.code === "KeyF") {
        toggleFreeze();
      }
    };
    globalThis.addEventListener("keydown", key, true);
    globalThis.addEventListener("keyup", keyUp, true);
    return () => {
      globalThis.removeEventListener("keydown", key, true);
      globalThis.removeEventListener("keyup", keyUp, true);
    };
  }, [
    clearSelection,
    compare,
    toggle,
    toggleFreeze,
    toggleLoop,
  ]);
};

export { commitOnEnter, useShortcuts };
