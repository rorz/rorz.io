import { type ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { type Replacement, useSource } from "./audio/use-source.ts";
import { Credits } from "./credits.tsx";
import { Intro } from "./intro.tsx";
import { ReplaceDialog } from "./replace-dialog.tsx";
import { Studio } from "./studio.tsx";

const App = () => {
  const { source, open, error, loading } = useSource();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [replacement, setReplacement] = useState<Replacement | null>(null);
  const begin = useCallback(
    (next: Replacement) => {
      if (next === "browse") {
        input.current?.click();
      } else {
        open(next);
      }
    },
    [
      open,
    ],
  );
  const request = useCallback(
    (next: Replacement) => {
      if (dirty) {
        setReplacement(next);
      } else {
        begin(next);
      }
    },
    [
      begin,
      dirty,
    ],
  );
  const browse = useCallback(
    () => request("browse"),
    [
      request,
    ],
  );
  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) {
      open(file);
    }
  };
  const keep = () => setReplacement(null);
  const replace = () => {
    if (replacement) {
      setReplacement(null);
      begin(replacement);
    }
  };
  useEffect(() => {
    let depth = 0;
    const isFile = (event: DragEvent) => event.dataTransfer?.types.includes("Files");
    const enter = (event: DragEvent) => {
      if (isFile(event)) {
        event.preventDefault();
        depth++;
        setDragging(true);
      }
    };
    const over = (event: DragEvent) => {
      if (isFile(event)) {
        event.preventDefault();
        if (event.dataTransfer) {
          event.dataTransfer.dropEffect = "copy";
        }
      }
    };
    const leave = (event: DragEvent) => {
      if (isFile(event)) {
        depth = Math.max(0, depth - 1);
        if (!depth) {
          setDragging(false);
        }
      }
    };
    const drop = (event: DragEvent) => {
      if (!isFile(event)) {
        return;
      }
      event.preventDefault();
      depth = 0;
      setDragging(false);
      const file = event.dataTransfer?.files[0];
      if (file) {
        request(file);
      }
    };
    const key = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "o" ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.repeat ||
        document.querySelector("dialog:modal")
      ) {
        return;
      }
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input,textarea,select,[contenteditable=true]")
      ) {
        return;
      }
      event.preventDefault();
      browse();
    };
    globalThis.addEventListener("dragenter", enter);
    globalThis.addEventListener("dragover", over);
    globalThis.addEventListener("dragleave", leave);
    globalThis.addEventListener("drop", drop);
    globalThis.addEventListener("keydown", key);
    return () => {
      globalThis.removeEventListener("dragenter", enter);
      globalThis.removeEventListener("dragover", over);
      globalThis.removeEventListener("dragleave", leave);
      globalThis.removeEventListener("drop", drop);
      globalThis.removeEventListener("keydown", key);
    };
  }, [
    browse,
    request,
  ]);
  return (
    <main className="flex min-h-dvh flex-col bg-white font-sans text-black scheme-light">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-black px-3 py-2 text-white">
        <span className="font-mono text-xs">
          <a aria-label="Music home" className="underline underline-offset-4" href="/">
            music.rorz.io
          </a>{" "}
          / stretch
        </span>
      </header>
      <Intro active={source?.sampleUrl} browse={browse} dragging={dragging} onSample={request} />
      <input
        accept="audio/*,.aif,.aiff,.flac,.m4a,.mp3,.ogg,.opus,.wav,.webm"
        aria-label="Open audio file"
        className="hidden"
        onChange={chooseFile}
        ref={input}
        type="file"
      />
      {error ? (
        <p className="border-black border-b px-3 py-2 text-red-700 text-xs" role="alert">
          {error}
        </p>
      ) : null}
      {source ? (
        <Studio key={source.id} loading={loading} onDirtyChange={setDirty} source={source} />
      ) : (
        <div className="flex-1 space-y-2 p-3">
          <p className="font-mono text-xs" role="status">
            {loading ? "Opening audio…" : "Choose an audio file to begin."}
          </p>
        </div>
      )}
      <Credits />
      {replacement && source ? (
        <ReplaceDialog current={source.name} next={replacement} onKeep={keep} onReplace={replace} />
      ) : null}
    </main>
  );
};

export { App };
