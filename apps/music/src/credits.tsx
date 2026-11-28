const link =
  "underline decoration-neutral-400 underline-offset-2 hover:text-black hover:decoration-black";

const Credits = () => (
  <footer className="flex flex-wrap items-baseline justify-end gap-x-3 gap-y-1 border-neutral-300 border-t px-3 py-1 font-mono text-neutral-600 text-[0.6875rem] leading-4">
    <span className="whitespace-nowrap">
      Made by{" "}
      <a className={link} href="https://rorz.io/" rel="noreferrer" target="_blank">
        Rory McMeekin
      </a>
    </span>
    <span className="whitespace-nowrap">
      Algorithm by{" "}
      <a
        className={link}
        href="https://www.paulnasca.com/algorithms-created-by-me"
        rel="noreferrer"
        target="_blank"
      >
        Paul Nasca
      </a>
    </span>
  </footer>
);

export { Credits };
