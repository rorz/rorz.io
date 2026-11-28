// Original artwork and release metadata from the artist's Bandcamp discography.
const featured = {
  cover: "deja-reve",
  date: "2026-05-06",
  path: "/album/d-j-r-v",
  title: "Déjà rêvé",
};
const releases = [
  {
    cover: "barely-conscious",
    date: "2025-01-27",
    path: "/track/barely-conscious",
    title: "Barely conscious",
  },
  {
    cover: "keyscape-bounces",
    date: "2025-03-26",
    path: "/album/keyscape-bounces",
    title: "keyscape bounces",
  },
  featured,
  {
    cover: "dont-swallow-your-hat",
    date: "2026-03-04",
    path: "/track/dont-swallow-your-hat",
    title: "dont swallow your hat",
  },
  {
    cover: "there-is-something-here",
    date: "2025-07-05",
    path: "/track/wip-there-is-something-here",
    title: "[wip] there is something here",
  },
];
const bandcamp = "https://rorz.bandcamp.com";
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  timeZone: "UTC",
  year: "numeric",
});
const arrow =
  "grid size-7 shrink-0 cursor-pointer place-items-center border border-zinc-700 text-sm leading-none hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-25 pointer-coarse:size-11";
const ReleaseShelf = () => (
  <section
    aria-label="Published music"
    className="group/shelf mt-3 border-t border-zinc-700"
    data-release-shelf=""
  >
    <div className="flex items-baseline justify-between gap-2 pt-3 font-mono text-xs">
      <h3 className="font-medium text-white">Releases</h3>
      <a
        className="text-zinc-400 underline decoration-zinc-700 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2"
        href="https://rorz.io/music"
      >
        rorz.io/music <span aria-hidden="true">↗</span>
      </a>
    </div>
    <ol
      aria-label="Record covers"
      className="relative flex snap-x snap-mandatory items-start gap-3 overflow-x-auto overscroll-x-contain py-4 group-data-[ready]/shelf:items-center group-data-[ready]/shelf:gap-0 group-data-[ready]/shelf:scrollbar-none group-data-[ready]/shelf:before:w-[calc(50%_-_2.5rem)] group-data-[ready]/shelf:before:shrink-0 group-data-[ready]/shelf:after:w-[calc(50%_-_2.5rem)] group-data-[ready]/shelf:after:shrink-0"
    >
      {releases.map((release) => (
        <li
          className="relative w-28 shrink-0 snap-center sm:w-32 group-data-[ready]/shelf:w-20"
          data-featured={release === featured || undefined}
          key={release.cover}
        >
          <a
            aria-label={`Listen to ${release.title} on Bandcamp`}
            className="relative block w-28 focus-visible:outline-2 focus-visible:outline-offset-2 group-data-[ready]/shelf:left-1/2 group-data-[ready]/shelf:-translate-x-1/2 sm:w-32"
            href={bandcamp + release.path}
          >
            {/* biome-ignore lint/performance/noImgElement: This static Vite page serves locally resized WebP covers. */}
            <img
              alt=""
              className="block aspect-square w-full border border-white/20 object-cover"
              decoding="async"
              height={350}
              src={`/covers/${release.cover}.webp`}
              width={350}
            />
            <span className="mt-1 block text-xs text-white group-data-[ready]/shelf:sr-only">
              {release.title}
            </span>
          </a>
          <time
            className="font-mono text-xs text-zinc-400 group-data-[ready]/shelf:hidden"
            dateTime={release.date}
          >
            {dateFormat.format(new Date(release.date))}
          </time>
        </li>
      ))}
    </ol>
    <div
      className="flex items-center justify-between gap-2 border-t border-zinc-800 pt-2"
      data-release-controls=""
      hidden={true}
    >
      <div
        aria-atomic={true}
        aria-live="polite"
        className="flex min-h-14 min-w-0 flex-1 flex-col justify-center font-mono sm:min-h-0"
      >
        <a
          className="block w-fit max-w-full text-sm text-white underline decoration-zinc-600 underline-offset-4 hover:decoration-white focus-visible:outline-2"
          data-release-link=""
          href={bandcamp + featured.path}
        >
          <span>{featured.title}</span> <span aria-hidden="true">↗</span>
        </a>
        <time className="text-xs text-zinc-400" dateTime={featured.date}>
          {dateFormat.format(new Date(featured.date))}
        </time>
      </div>
      <div className="flex gap-1">
        <button aria-label="Previous release" className={arrow} data-step={-1} type="button">
          ←
        </button>
        <button aria-label="Next release" className={arrow} data-step={1} type="button">
          →
        </button>
      </div>
    </div>
  </section>
);

export { ReleaseShelf };
