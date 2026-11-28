import type { Slice } from "./protocol.ts";
import { outputFrames, type StretchSettings } from "./stretch.ts";

interface PlaybackControls {
  settings: StretchSettings;
  freeze: boolean;
  loop: boolean;
}
const sourceFrame = (slice: Slice, elapsed = 0) => {
  if (slice.hold !== undefined) {
    return slice.hold;
  }
  const total = outputFrames(slice.settings);
  const frame = slice.loop
    ? (slice.offset + elapsed) % total
    : Math.min(total, slice.offset + elapsed);
  return slice.settings.start + frame / slice.settings.factor;
};

// Only the next unscheduled block adopts a change. Already-scheduled audio keeps its clock.
const nextBlock = (cursor: Slice, controls: PlaybackControls, length: number, seek?: number) => {
  const { settings, freeze, loop } = controls;
  const { start, end, factor } = settings;
  const anchor = seek ?? sourceFrame(cursor);
  const regionChanged = cursor.settings.start !== start || cursor.settings.end !== end;
  const frame =
    regionChanged && (anchor < start || anchor >= end)
      ? start
      : Math.max(start, Math.min(end, anchor));
  const hold = freeze ? Math.min(end - 1, Math.round(frame)) : undefined;
  const changed =
    seek !== undefined ||
    cursor.settings !== settings ||
    cursor.hold !== hold ||
    cursor.loop !== loop;
  const total = outputFrames(settings);
  let offset = cursor.offset;
  if (changed && !(hold !== undefined && hold === cursor.hold)) {
    offset = Math.round((frame - start) * factor);
  }
  if (loop && hold === undefined) {
    offset %= total;
  }
  const count = loop || freeze ? length : Math.max(0, Math.min(length, total - offset));
  const slice: Slice = {
    hold,
    loop,
    offset,
    settings,
  };
  return {
    count,
    next: {
      ...slice,
      offset: offset + count,
    },
    previous: changed ? cursor : undefined,
    slice,
  };
};

export { nextBlock, type PlaybackControls, sourceFrame };
