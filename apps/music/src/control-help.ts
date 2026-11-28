import type { Effects } from "./audio/effects.ts";

const help: Partial<
  Record<
    keyof Effects,
    {
      hint?: string;
      info?: string;
    }
  >
> = {
  bandwidth: {
    hint: "Wider bands let more vibrato through.",
    info: "Each band surrounds one harmonic. Its width is measured in cents, or hundredths of a semitone. A longer analysis window can separate closer pitches.",
  },
  cents: {
    hint: "Adjust between notes. 100 cents is one semitone.",
  },
  fundamental: {
    hint: "Tune to the note you want to bring out.",
    info: "At 220 Hz the filter favours 220, 440, 660 Hz and so on. These are the base note and its harmonics.",
  },
  gain: {
    hint: "0 dB keeps the level. Left cuts, right boosts.",
  },
  harmonics: {
    hint: "Draw out one note and its overtones.",
    info: "Turn up the mix to soften frequencies between the harmonics of the base note. The filter works on sound already in the recording.",
  },
  highCut: {
    hint: "Roll off treble.",
  },
  lowCut: {
    hint: "Roll off bass.",
  },
  partials: {
    hint: "Raise to keep more upper harmonics.",
  },
  pitch: {
    hint: "+12 raises every note by one octave.",
  },
  shift: {
    hint: "Give pitched sounds a metallic ring.",
    info: "A +100 Hz shift moves 200 Hz to 300 Hz and 400 Hz to 500 Hz. The second tone is no longer an octave above the first, which can give a pitched sound a metallic edge.",
  },
  spread: {
    hint: "Blur clear tones into a noisier sound.",
    info: "Blends the energy in neighbouring frequency bands. Raising it smears narrow peaks into a broader, noisier sound.",
  },
  tilt: {
    hint: "Negative favours bass. Positive favours treble.",
    info: "Tilt is measured in decibels per octave. With +3 dB/oct, 2 kHz gains 3 dB and 500 Hz loses 3 dB, relative to 1 kHz.",
  },
  tone: {
    hint: "Left favours breath and hiss. Right favours ringing notes.",
    info: "The editor compares each frequency with its neighbours. Peaks that stand out tend to belong to pitched sounds. At the centre, both keep their original levels.",
  },
  width: {
    hint: "0% is mono. 100% keeps the original width.",
    info: "Above 100%, differences between the left and right channels grow louder while sounds shared by both stay in the centre.",
  },
};

export { help };
