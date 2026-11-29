# PaulStretch UI checklist

**In progress.** Checked items record implemented behaviour. Rory will sign off on the interface.

## Current changes

- [x] Clamp and snap pointer, keyboard and typed values to each control's precision. Verify the Pitch summary at +3 semitones and +28 cents and across zero while playing.
- [x] Use one shared control component for faders, knobs and boxed number fields. Group each label, hint and control pair with space between parameters.
- [x] Double-click either the slider or its number to restore that parameter's default. Reset the zoom slider to the full track.
- [x] Give Window length seven evenly spaced FFT stops and a millisecond field that snaps to the nearest supported size.
- [x] Centre gain at 0 dB, label the cut and boost limits, and show the adjustment extending from unity.
- [x] Pair the EQ cutoffs as rotary controls with precise numeric entry and a frequency response drawn from the audio engine. Check vertical dragging, fine adjustment and reset.
- [x] Show **OFF** on the Harmonic filter and its mix field at zero. Keep the other controls visible, greyed out and disabled. Restore their settings when the mix returns.
- [x] Underline the music home link and remove the header's Almanac link and the Hear original transport button.
- [x] Use **Waveform**, **Spectrum**, **Reset** and **Selection** for the scope headings and zoom actions.
- [x] Offer five self-hosted samples. Document the origin of Glass study and the source and licence of each new recording.
- [x] List the five underlined links as **Examples:** below the introduction. Confirm replacement of unexported edits from an example link, file chooser or file drop. Cancelling keeps the current edit.
- [x] Upload a mono file, check playback and the single waveform, and confirm the exported WAV has one channel.
- [x] Use circular knobs for Low cut, High cut, Spectral tilt, Fine tune and Stereo width. Mark the neutral position and retain exact entry.
- [x] Order the sections Stretch, Texture, Harmonic Filter, EQ, Pitch and Output.
- [x] Resize the desktop sidebar from its divider with a pointer or keyboard. Keep the waveform usable at either limit and keep the phone layout stacked.
- [x] Place **Made by Rory McMeekin** and **Algorithm by Paul Nasca** together at the bottom right. Keep recording credits in the README and FLAC metadata.
- [x] Start with **Loop** on when opening the editor or a recording. A second press turns it off.
- [x] Give Stretch a bold black header, a white control area and a heavier outline around that section alone.
- [x] Start the desktop sidebar and its divider directly below the intro. Align the track title and details row with Play in the waveform column as the sidebar resizes.
- [x] Remove the byline link above the shared almanac heading on music, puzzles and rorz.io.
- [x] Use Paul Nasca’s spelling, **PaulStretch**, and link the name in the intro directly to his algorithm description.
- [x] Send one cookieless PostHog pageview from the music home and editor to the existing project, tagged with the music app and environment.
- [x] Start mobile audio on the first Play tap and request the media playback route on iOS. Measured stereo and mono output on an iPhone 17 Pro simulator and touch-enabled Chromium. Checked interruption and retry in WebKit.
- [x] Shorten control labels and keep explanations behind the info buttons. Show a single file chooser prompt on touchscreens.

## Current review

- [ ] Review the introduction, file drop target and editor proportions on desktop and phone.
- [ ] Review the expanded controls, fader feel and help popovers during playback.
- [ ] Review the Loop and Freeze indicators, transport times and animated duration.
- [ ] Review waveform selection, cursor times, pan and pinch, zoom controls and overview shading.
- [ ] Review the spectrum while paused and playing, and both scopes of WAV export.
- [ ] Review the music almanac’s record selection and Cover Flow on desktop and phone.
- [ ] Rory’s final UI sign-off.

## Sidebar scrolling

- [x] Scroll the whole desktop sidebar with several panels expanded. With all six open, a wheel gesture reached the WAV settings and returned to Stretch. The waveform stayed in place.
- [x] Tab from Stereo width to WAV bit depth. At phone width, reach the same control by scrolling the page.

## Open and play

- [x] Provide a standalone music workspace at `/stretch` on the port printed by `bun run dev:music`.
- [x] Keep the music index black, with a semibold link to Stretch and a small shelf of published releases linked to Bandcamp and rorz.io/music.
- [x] Give sites a slot in the outlined current entry of the shared almanac. The directory works as static HTML. Only the music index loads the Cover Flow interaction.
- [x] Identify PaulStretch as an editor and explain how it holds pitch while stretching time. Offer a visible file drop target, file chooser and a playable starting track.
- [x] Use the monochrome Datamatics and shape-packing visual language, square controls and a red playhead.
- [x] Keep the waveform and compact sidebar below the introduction and fill the remaining desktop height. Stack the editor and controls on phones.
- [x] Space plays or pauses from every focused control, including numeric fields, popovers and the export menu. Holding Space toggles once.

## Shape the sound

- [x] Open Stretch by default with one slider, one editable multiplier and absolute 1×, 2×, 8×, 32× and 128× presets. Keep region editing on the waveform.
- [x] Review every control against the audio engine with a music teacher. Use listening examples in the hints and put extra detail behind the info buttons. Group metallic frequency shifts with Texture.
- [x] Apply sound changes during playback. Preserve the playhead and crossfade into the new settings.
- [x] Use square, graduated faders with pointer, touch, keyboard and precise numeric entry.
- [x] Add brief descriptions where needed. Explain advanced settings on hover, keyboard focus or tap.
- [x] Start the sidebar with **Stretch** and allow several accordion items to stay open independently.
- [x] Keep **Freeze** and **Loop** labels fixed. Mark Freeze with a hollow or filled square and **Frozen** at the held playhead. Mark Loop with repeat arrows and a red active state.
- [x] Compare the original and stretched audio at the same source position.

## Waveform and spectrum

- [x] Draw a multiresolution, per-channel peak/RMS waveform down to individual samples. Keep pointer feedback local to the playhead and selection.
- [x] Show absolute full-track position and duration at the top right. Use time relative to the selection in the waveform ruler and cursor chip. Reflect the stretch factor and original-audition mode in both.
- [x] Roll the multiplier and time readouts in the direction of a preset change. Retarget moving digits when another preset is chosen and honour reduced motion.
- [x] Keep the output spectrum visible. Show a fine grey processed trace at the paused cursor. During playback, show the live trace, peak frequency and level.
- [x] Keep the spectrum heading the same in both states. Remove the “Paused”, “Live” and “Stretched time” captions.
- [x] Put the divider above zoom. Use a smaller, subdued gesture hint underneath. Remove the Peak/RMS legend and the bottom selection/output/privacy bar.

## Zoom and selection

- [x] Use a continuous zoom fader and a draggable waveform overview with resizable edges.
- [x] Draw two fine, non-interactive red lines on the overview at the selection’s source boundaries. Keep their positions fixed while the viewport moves.
- [x] Shade the space between the markers with a subtle red wash and fine diagonal red hatching at 20% opacity.
- [x] Align the multiplier with the thumb and keep it close to the rail. Reserve enough width for every zoom value so changing digits cannot move neighbouring controls.
- [x] Place the zoom reset action with its expand icon after the multiplier. Put the selection zoom action beside it, before the overview.
- [x] Disable and grey out the selection zoom action when the viewport already fits the range, including selections smaller than the minimum zoom window. Panning or resetting the view re-enables it.
- [x] Pan horizontally on a desktop trackpad, pan with two fingers on the waveform or drag the overview with one finger. Anchor pinches at the cursor or two-finger midpoint.
- [x] Click or tap to seek. Drag to select immediately with one finger or a mouse. Shift and the left or right arrow extend the selection from the focused playhead.
- [x] Overlay an outlined **× Clear selection** above the right selection boundary. Keep the button reachable if the boundary is outside the viewport.
- [x] Clear with Escape or the button. Escape also cancels an unfinished drag. Creating and clearing selections preserves waveform geometry.
- [x] Clicking the waveform leaves its perimeter unoutlined. Keyboard focus is indicated at the playhead.

## Export

- [x] Show **Export (.wav)** with the whole file active. With a selection, default to **Export selected (.wav)** and offer **Export entire track (.wav)** in the caret menu.
- [x] Use the same seeded stereo renderer for preview and export. Support 16-bit PCM, 24-bit PCM and 32-bit float. Report export errors beside the export control.

## Regression checks

- [x] Dragged the sidebar from 224 to 316 pixels, reached its 192- and 480-pixel limits, and double-clicked to reset. The track title aligned with Play at both extremes. At 390 pixels the controls stacked and both footer credits fit on one line.
- [x] A 30-pixel drag on Fine tune changed the setting by 40 cents, or 5 cents with Shift. Checked the neutral resets for Fine tune, Spectral tilt and Stereo width. Verified the Stretch header, white body and two-pixel outline.
- [x] Opened all five recordings. Cancelling an example change, a file chooser or a drop kept the current edits. Opening the file after confirmation succeeded. After a successful export, switching examples went straight through.
- [x] Uploaded and played a 0.5-second, 48 kHz mono WAV. Observed the single M lane and verified a non-silent, 24-bit, one-channel, 48 kHz WAV of exactly one second at 2×.
- [x] Changed pitch, FFT size and filter cutoff during playback of a 440 Hz tone. Transposition moved the peak to about 880 Hz. Observed 1,823 scheduled audio blocks with zero gaps, empty blocks or stop calls.
- [x] Reopened a half-second selection rendered at 2× as a one-second stereo WAV. At 1×, verified a 0.5-second selection export and a 12-second full export from the same selection.
- [x] Checked desktop and mobile geometry, endpoint placement, fixed zoom readout, shortcut focus, both ticker directions and multiple open panels. Verified the absolute transport and relative ruler and cursor in both audition modes.
- [x] Verified with native touch emulation at 390 × 844. Fast one-finger swipes selected 20–70% and 30–80% in opposite directions. Tapping sought, cancellation discarded the drag, and the waveform kept its height.
- [x] A second finger took over an in-progress drag. Pinching halved 576,000 visible frames around the same midpoint. Two-finger panning then moved the view by 28,800 frames and left the playhead in place.
- [x] Rendered a 256 Hz tone at full spectral blur. The noise and tone settings retain measurably different output energy.
- [x] Passed music tests, type checking, dependency checks, repository policy checks, the full build and the Worker dry run.
- [x] Changed presets during playback and typed 2.75× on a 12-second track. Playback continued with a 33-second duration. Switching 8× → 128× → 2× reversed the running digit rolls. Reduced motion displayed the target immediately.
- [x] Passed `bun run check` and `bun run verify` with the default test command. All 159 tests passed and all six apps built.
