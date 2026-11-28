interface AudioSample {
  name: string;
  url: string;
}

const glassStudy: AudioSample = {
  name: "Glass study",
  url: "/glass-study.flac",
};
const samples: readonly AudioSample[] = [
  glassStudy,
  {
    name: "Drum break",
    url: "/samples/drum-break.flac",
  },
  {
    name: "Spoken count",
    url: "/samples/spoken-count.flac",
  },
  {
    name: "Cello harmonics",
    url: "/samples/cello-harmonics.flac",
  },
  {
    name: "Shoreline",
    url: "/samples/shoreline.flac",
  },
];

export { type AudioSample, glassStudy, samples };
