import type { ReactNode } from "react";
import { type AlmanacLocation, type Site, sites } from "./directory.ts";

const pageLink =
  "inline-flex items-center gap-2 py-1 underline decoration-zinc-600 underline-offset-4 hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2";

interface SiteContent {
  /** The current site's contribution below its links. */
  readonly children?: ReactNode;
  readonly pageIcons?: Readonly<Record<`/${string}`, ReactNode>> | undefined;
}

interface SiteEntryProps extends SiteContent {
  readonly site: Site;
  readonly here?: boolean;
}

const SiteEntry = ({
  site: { host, pages },
  here = false,
  children,
  pageIcons,
}: SiteEntryProps) => {
  const origin = here ? "" : `https://${host}`;
  return (
    <li
      className={`border px-3 py-2 ${here ? "almanac-fringe mb-3 border-white" : "border-transparent border-t-zinc-800"}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="font-semibold">
          <a
            aria-current={here ? "location" : undefined}
            className="inline-block py-1 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            href={`${origin}/`}
          >
            {host}
          </a>
        </h2>
        {here ? (
          <span className="bg-red-400/20 px-1.5 py-0.5 text-xs text-red-300">You are here</span>
        ) : null}
      </div>
      {pages !== undefined && (
        <ul className="mt-1 mb-1 border-l border-zinc-700 pl-3 text-zinc-300">
          {pages.map(({ children: links, featuredHere, label, path }) => (
            <li className="flex flex-wrap items-baseline gap-x-4" key={path}>
              <a
                className={here && featuredHere ? `${pageLink} font-semibold` : pageLink}
                href={`${origin}${path}`}
              >
                {pageIcons?.[path]}
                {label}
              </a>
              {links !== undefined && (
                <ul className="flex flex-wrap gap-x-3 text-xs text-zinc-400">
                  {links.map((link) => (
                    <li key={link.path}>
                      <a className={pageLink} href={`${origin}${link.path}`}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
      {children}
    </li>
  );
};

interface AlmanacProps extends SiteContent {
  readonly current: AlmanacLocation;
}

const Almanac = ({ current, children, pageIcons }: AlmanacProps) => {
  const local = sites.find(({ host }) => host === current);

  return (
    <main className="isolate min-h-dvh w-full bg-black px-5 py-7 text-zinc-100 scheme-dark sm:p-10">
      <div className="max-w-md">
        <h1 className="mb-6 font-sans text-4xl leading-none font-semibold tracking-tighter">
          almanac
        </h1>
        <nav aria-label="Almanac">
          <ul className="font-mono text-sm">
            {local !== undefined && (
              <SiteEntry here={true} pageIcons={pageIcons} site={local}>
                {children}
              </SiteEntry>
            )}
            {sites
              .filter(({ host }) => host !== current)
              .map((site) => (
                <SiteEntry key={site.host} site={site} />
              ))}
          </ul>
        </nav>
      </div>
    </main>
  );
};

const AlmanacLink = () => (
  <a className="text-neutral-300 hover:underline focus-visible:underline" href="/almanac">
    Almanac
  </a>
);

export { Almanac, AlmanacLink };
