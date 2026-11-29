interface PageLink {
  readonly label: string;
  readonly path: `/${string}`;
}

interface PageGroup extends PageLink {
  readonly children?: readonly PageLink[];
  readonly featuredHere?: boolean;
}

interface Site {
  readonly host: string;
  readonly pages?: readonly PageGroup[];
}

const sites = [
  {
    host: "rorz.io",
    pages: [
      {
        label: "Writing",
        path: "/writing",
      },
      {
        label: "Work",
        path: "/work",
      },
      {
        children: [
          {
            label: "Photographs",
            path: "/images/photographs",
          },
          {
            label: "Moving",
            path: "/images/moving",
          },
          {
            label: "Drawings",
            path: "/images/drawings",
          },
        ],
        label: "Images",
        path: "/images",
      },
      {
        label: "Music",
        path: "/music",
      },
      {
        children: [
          {
            label: "The Best",
            path: "/lists/the-best",
          },
          {
            label: "Places",
            path: "/lists/places",
          },
          {
            label: "Reading",
            path: "/lists/reading",
          },
        ],
        label: "Lists",
        path: "/lists",
      },
      {
        label: "About",
        path: "/about",
      },
      {
        label: "Résumé",
        path: "/resume",
      },
      {
        label: "Almanac",
        path: "/almanac",
      },
    ],
  },
  {
    host: "datamatics.rorz.io",
  },
  {
    host: "diffly.rorz.io",
  },
  {
    host: "flareshelf.rorz.io",
  },
  {
    host: "jevball.rorz.io",
  },
  {
    host: "music.rorz.io",
    pages: [
      {
        featuredHere: true,
        label: "PaulStretch Editor",
        path: "/stretch",
      },
    ],
  },
  {
    host: "puzzles.rorz.io",
    pages: [
      {
        label: "Semicircle Packing Explorer",
        path: "/semicircle-packing",
      },
    ],
  },
] as const satisfies readonly Site[];

type AlmanacLocation = (typeof sites)[number]["host"];

export { type AlmanacLocation, type Site, sites };
