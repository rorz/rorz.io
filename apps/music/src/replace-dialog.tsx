import { type SyntheticEvent, useId, useLayoutEffect, useRef } from "react";
import type { Replacement } from "./audio/use-source.ts";
import { buttonClass } from "./buttons.ts";

const ReplaceDialog = ({
  current,
  next,
  onKeep,
  onReplace,
}: {
  current: string;
  next: Replacement;
  onKeep: () => void;
  onReplace: () => void;
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  const keep = () => {
    ref.current?.close();
    onKeep();
  };
  const replace = () => {
    ref.current?.close();
    onReplace();
  };
  const cancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    keep();
  };
  return (
    <dialog
      aria-describedby={id + "-description"}
      aria-labelledby={id}
      className="fixed inset-0 m-auto w-80 max-w-[calc(100%-2rem)] border border-black bg-white p-0 text-black backdrop:bg-black/40"
      onCancel={cancel}
      ref={ref}
    >
      <h2
        className="border-black border-b px-4 py-2 font-mono text-sm font-semibold break-words"
        id={id}
      >
        {next === "browse" ? "Choose a new file?" : `Open ${next.name}?`}
      </h2>
      <p className="px-4 pt-3 text-sm leading-snug break-words" id={id + "-description"}>
        Unexported changes to {current} will be lost.
      </p>
      <div className="flex justify-end gap-2 p-4">
        <button className={buttonClass} onClick={keep} type="button">
          Keep editing
        </button>
        <button
          className="border border-black bg-black px-2.5 py-1 text-white text-xs hover:bg-neutral-700"
          onClick={replace}
          type="button"
        >
          {next === "browse" ? "Choose file" : next instanceof File ? "Open file" : "Open sample"}
        </button>
      </div>
    </dialog>
  );
};

export { ReplaceDialog };
