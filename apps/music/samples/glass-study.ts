// Original Glass study synthesizer. Writes 12 seconds of interleaved 44.1 kHz stereo s16 PCM.
import { stdout, write } from "bun";

const rate = 44_100;
const stereoPhaseOffset = Number(Math.PI.toFixed(5));
const duration = 12;
const pcm = new Int16Array(rate * duration * 2);
// Onset in seconds, fundamental in Hz, strike velocity.
const notes: readonly [
  number,
  number,
  number,
][] = [
  [
    0.08,
    220,
    0.82,
  ],
  [
    0.57,
    660,
    0.24,
  ],
  [
    1.51,
    329.63,
    0.72,
  ],
  [
    2.42,
    493.88,
    0.4,
  ],
  [
    3.12,
    293.66,
    1,
  ],
  [
    3.38,
    587.33,
    0.38,
  ],
  [
    4.25,
    369.99,
    0.64,
  ],
  [
    5.33,
    246.94,
    0.84,
  ],
  [
    6.18,
    440,
    0.5,
  ],
  [
    7,
    329.63,
    0.82,
  ],
  [
    7.22,
    659.25,
    0.45,
  ],
  [
    8.1,
    554.37,
    0.65,
  ],
  [
    8.78,
    277.18,
    0.81,
  ],
  [
    9.57,
    369.99,
    0.55,
  ],
  [
    10.08,
    220,
    0.82,
  ],
];
for (let frame = 0; frame < rate * duration; frame++) {
  const time = frame / rate;
  for (let channel = 0; channel < 2; channel++) {
    let sum = 0;
    for (const [index, [onset, hz, velocity]] of notes.entries()) {
      const age = time - onset - channel * 0.0017 * (index % 4);
      if (age < 0 || age > 4.5) {
        continue;
      }
      const pan = 0.84 + 0.16 * Math.sin(index * 2.1 + channel * stereoPhaseOffset);
      const phase = 2 * Math.PI * age * hz;
      const strike = (1 - Math.exp(-age * 105)) * Math.exp(-age * (1.45 + 0.3 * Math.sin(index)));
      const metal =
        Math.sin(phase) +
        0.44 * Math.exp(-age * 1.3) * Math.sin(phase * 2.012) +
        0.28 * Math.exp(-age * 3.8) * Math.sin(phase * 3.94) +
        0.16 * Math.exp(-age * 4.1) * Math.sin(phase * 6.72);
      sum +=
        velocity *
        pan *
        strike *
        metal *
        (0.83 + 0.17 * Math.cos(2 * Math.PI * (3.6 + channel * 0.7) * age));
    }
    const fade = Math.min(1, (duration - time) * 2.5);
    pcm[frame * 2 + channel] = Math.round(32_767 * 0.86 * Math.tanh(1.5 * sum) * fade);
  }
}
await write(stdout, new Uint8Array(pcm.buffer));
