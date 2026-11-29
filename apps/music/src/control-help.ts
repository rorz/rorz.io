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
    info: "Wider bands let more vibrato through. Narrower bands isolate each harmonic.",
  },
  cents: {
    hint: "100 cents = 1 semitone",
  },
  fundamental: {
    info: "A base of 220 Hz picks out 220, 440, 660 Hz and so on.",
  },
  harmonics: {
    info: "Turn up the mix to bring out the base note and its harmonics in the recording.",
  },
  pitch: {
    hint: "12 steps = 1 octave",
  },
  shift: {
    info: "Adds the same Hz to every frequency. The notes can take on a metallic ring.",
  },
  spread: {
    info: "Spreads each tone into nearby frequencies for a noisier sound.",
  },
  tilt: {
    info: "Turn left for more bass or right for more treble. The balance pivots at 1 kHz.",
  },
  tone: {
    info: "Move left for breath and hiss, right for ringing notes. The centre keeps both.",
  },
  width: {
    hint: "0% = mono · 100% = original",
    info: "Above 100%, sounds that differ between left and right get louder.",
  },
};

export { help };
