# Music

The music home page adds a Cover Flow shelf to its entry in the shared almanac. Swipe, scroll, use the arrows or select a neighbouring cover. The centred record opens on Bandcamp. The artwork and release links also work without JavaScript. The shelf links to [Rory’s music page](https://rorz.io/music) and uses covers from [his Bandcamp catalogue](https://rorz.bandcamp.com/music).

[PaulStretch](https://music.rorz.io/stretch) is a local audio editor. Open a file or choose one of the five **Examples** below the introduction. Opening another recording asks for confirmation when there are unexported edits. Click the waveform to seek, drag to select a region, or zoom down to individual samples. White shows sample peaks, grey shows RMS energy, and the red line follows the source playhead.

Set Stretch with the slider, type a multiplier from 1× to 1000×, or tap a preset. **2×** makes a recording twice its original length. The multiplier and time readouts roll toward the new setting. Changes crossfade into the running audio.

**Texture** offers seven window lengths, spectral blur, noise–tone balance and frequency shift. Raise the **Harmonic Filter** mix to enable its tuning controls. **EQ** plots the combined response of low cut, high cut and spectral tilt. **Pitch** provides transposition and fine tuning. **Output** sets gain, stereo width and WAV bit depth. Gain is centred at 0 dB. Mono audio has a single waveform and exports to a one-channel WAV.

Drag a knob up or down, hold Shift for finer movement, or type a value alongside it. Double-click a rail, knob or number to restore its default. Drag the desktop sidebar divider to change its width. A focused divider accepts the left and right arrows. Double-click restores the original width.

**Freeze** sustains the sound at the playhead. **Loop** starts on and repeats the selection or track. The spectrum shows a grey trace at the paused cursor. Playback brightens the trace and adds peak frequency and level.

Space plays or pauses from any control. O opens audio, A switches audition, L loops, and F freezes. Drag across the waveform with one finger or a mouse to select. With the waveform focused, Shift and the left or right arrow extend a selection from the playhead. Escape clears it. Pan with two fingers on the waveform, scroll horizontally on a trackpad, or drag the overview. Pinch to zoom around the midpoint.

**Export (.wav)** renders the entire track. Select a region and the main export button renders that region. Its caret also offers the entire track. Both use the current sound settings. The worker uses seeded, stereo-linked phase randomisation based on Paul Nasca’s algorithm. Audio is decoded at the device’s working sample rate. Mono and stereo are preserved. Surround inputs use the browser’s stereo downmix. [Paul Nasca’s algorithm](https://www.paulnasca.com/algorithms-created-by-me)

Choose 16-bit PCM, 24-bit PCM, or 32-bit float under **Output**. Exports above 128 MiB stream to disk in browsers that support direct file saving. The RIFF WAV size limit is 4 GiB. The build includes the [notices for bundled libraries](public/third-party-licenses.txt).

Run `bun run dev:music` from the repository root. The music index is at `http://localhost:4449/` and the instrument is at `/stretch`. Use `bun run deploy:music:dry` to check the production package and `bun run deploy:music` to publish it.

Both music pages send one cookieless `$pageview` to the shared PostHog project per page load, tagged with `app: "music"` and the Vite environment. The editor keeps uploads and edits on the device. The build includes SDK licences at `/licenses/dependencies.md`.

## Sample recordings

**Glass study** was synthesised for this editor from fifteen strikes with decaying sine partials. Its generator reproduces the shipped stereo audio sample for sample. The repository has an MIT licence. The original recording has no separate public-domain dedication. [Generator](samples/glass-study.ts) · [Repository licence](../../LICENSE)

The four recordings below are hosted locally as 16-bit FLAC. Each artist released their source under CC0. The files include artist, source and licence tags. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

| Sample          | Recording                                                                                                                            | Edit                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| Drum break      | unfa's hand-played acoustic break at 157 BPM. [Freesound](https://freesound.org/people/unfa/sounds/185615/)                          | Full loop, attenuated 4 dB.                         |
| Spoken count    | steprock counting aloud. [Freesound](https://freesound.org/people/steprock/sounds/541622/)                                           | First four numbers, mixed to mono.                  |
| Cello harmonics | NikoletB playing a natural-harmonic glissando. [Freesound](https://freesound.org/people/NikoletB/sounds/846669/)                     | Full phrase, gain raised and ends faded.            |
| Shoreline       | Alex_hears_things recording small waves on a sandy shore. [Freesound](https://freesound.org/people/Alex_hears_things/sounds/352356/) | Nine seconds from 0:18, gain raised and ends faded. |
