import { type ReactNode, useId } from "react";

const Band = ({
  title,
  value,
  children,
  expanded,
  primary = false,
  toggle,
}: {
  title: string;
  value: string | null;
  children: ReactNode;
  expanded: readonly string[];
  primary?: boolean;
  toggle: (title: string) => void;
}) => {
  const id = useId();
  const open = expanded.includes(title);
  const toggleSection = () => toggle(title);
  return (
    <section className={primary ? "border-2 border-black bg-white" : "border-neutral-200 border-b"}>
      <h3>
        <button
          aria-controls={id}
          aria-expanded={open}
          className={
            "flex w-full cursor-pointer items-center justify-between gap-1.5 px-3 focus-visible:outline-2 focus-visible:-outline-offset-2 " +
            (primary
              ? "bg-black py-2 text-white text-sm hover:bg-neutral-800 focus-visible:outline-white"
              : "py-1.5 text-xs hover:bg-neutral-100 aria-expanded:bg-neutral-100")
          }
          onClick={toggleSection}
          type="button"
        >
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="w-2 font-mono">
              {open ? "−" : "+"}
            </span>
            <strong className={primary ? "font-mono font-bold" : "font-mono font-medium"}>
              {title}
            </strong>
          </span>
          {value === null ? null : (
            <span
              className={
                "shrink-0 whitespace-nowrap text-right font-mono tabular-nums " +
                (primary ? "text-white" : "text-neutral-600")
              }
            >
              {value}
            </span>
          )}
        </button>
      </h3>
      <div className="space-y-5 px-3 pt-3 pb-4" hidden={!open} id={id}>
        {children}
      </div>
    </section>
  );
};

export { Band };
