import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

const defaultWidth = 224;
const minimumWidth = 192;
const storageKey = "rorz.stretch.sidebar-width";
const limit = () =>
  Math.max(minimumWidth, Math.min(480, Math.floor(document.documentElement.clientWidth * 0.45)));
const storedWidth = () => {
  try {
    const value = Number(localStorage.getItem(storageKey));
    return Number.isFinite(value) && value >= minimumWidth ? Math.min(480, value) : defaultWidth;
  } catch (error) {
    if (!(error instanceof DOMException)) {
      throw error;
    }
    return defaultWidth;
  }
};
const Sidebar = ({ children }: { children: ReactNode }) => {
  const id = useId();
  const [preferred, setPreferred] = useState(storedWidth);
  const [maximum, setMaximum] = useState(limit);
  const width = Math.min(preferred, maximum);
  const drag = useRef<{
    id: number;
    x: number;
    width: number;
  } | null>(null);
  useEffect(() => {
    const resize = () => setMaximum(limit());
    globalThis.addEventListener("resize", resize);
    return () => globalThis.removeEventListener("resize", resize);
  }, []);
  const bound = (n: number) => Math.round(Math.max(minimumWidth, Math.min(maximum, n)));
  const commit = (n: number) => {
    const next = bound(n);
    setPreferred(next);
    try {
      localStorage.setItem(storageKey, String(next));
    } catch (error) {
      // Keep the in-memory width when the browser denies storage or its quota is full.
      if (!(error instanceof DOMException)) {
        throw error;
      }
    }
  };
  const down = (e: PointerEvent<HTMLHRElement>) => {
    if (e.button !== 0 || drag.current) {
      return;
    }
    e.preventDefault();
    e.currentTarget.focus({
      preventScroll: true,
    });
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      width,
      x: e.clientX,
    };
  };
  const move = (e: PointerEvent<HTMLHRElement>) => {
    const start = drag.current;
    if (start?.id === e.pointerId) {
      setPreferred(bound(start.width + e.clientX - start.x));
    }
  };
  const up = (e: PointerEvent<HTMLHRElement>) => {
    const start = drag.current;
    if (start?.id === e.pointerId) {
      drag.current = null;
      commit(start.width + e.clientX - start.x);
    }
  };
  const cancel = () => {
    if (drag.current) {
      setPreferred(drag.current.width);
      drag.current = null;
    }
  };
  const reset = () => commit(defaultWidth);
  const key = (e: KeyboardEvent<HTMLHRElement>) => {
    const step = e.shiftKey ? 32 : 8;
    const sizes: Record<string, number> = {
      ArrowLeft: width - step,
      ArrowRight: width + step,
      End: maximum,
      Home: minimumWidth,
    };
    const next = sizes[e.key];
    if (next !== undefined) {
      e.preventDefault();
      commit(next);
    }
  };
  return (
    <>
      <aside
        aria-label="Sound controls"
        className="w-full min-w-0 shrink-0 bg-white sm:min-h-0 sm:w-(--panel-width) sm:overflow-y-auto sm:overscroll-y-contain sm:contain-size sm:scrollbar-gutter-stable"
        id={id}
        style={
          {
            "--panel-width": width + "px",
          } as CSSProperties
        }
      >
        {children}
      </aside>
      <div className="group relative hidden w-2 shrink-0 items-center justify-center bg-neutral-50 sm:flex pointer-coarse:w-4">
        <hr
          aria-controls={id}
          aria-label="Sidebar width"
          aria-orientation="vertical"
          aria-valuemax={maximum}
          aria-valuemin={minimumWidth}
          aria-valuenow={width}
          aria-valuetext={width + " pixels"}
          className="absolute inset-0 m-0 h-full w-full cursor-col-resize touch-none border-x border-y-0 border-neutral-200 hover:bg-neutral-200 focus-visible:outline-1 focus-visible:-outline-offset-1 active:bg-neutral-300"
          onDoubleClick={reset}
          onKeyDown={key}
          onLostPointerCapture={cancel}
          onPointerCancel={cancel}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          tabIndex={0}
          title="Resize sidebar · Double-click to reset"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none relative h-6 w-0.5 bg-neutral-400 group-hover:bg-black group-focus-within:bg-black"
        />
      </div>
    </>
  );
};

export { Sidebar };
