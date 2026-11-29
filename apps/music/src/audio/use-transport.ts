import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPlayer } from "./player.ts";
import type { PlaybackControls } from "./timeline.ts";
import type { Source } from "./use-source.ts";

const useTransport = (source: Source, controls: PlaybackControls) => {
  const player = useMemo(
    () => createPlayer(source),
    [
      source,
    ],
  );
  const [state, setState] = useState<"paused" | "starting" | "playing">("paused");
  const playing = state === "playing";
  const [frame, setFrame] = useState(controls.settings.start);
  const [error, setError] = useState("");
  const position = useRef(controls.settings.start);
  const update = useCallback((next: number) => {
    position.current = next;
    setFrame(next);
  }, []);
  useEffect(() => {
    player.configure(controls);
    if (player.position() === undefined) {
      const { start, end } = controls.settings;
      if (position.current < start || position.current > end) {
        update(start);
      }
    }
  }, [
    controls,
    player,
    update,
  ]);
  useEffect(
    () => () => player.stop(),
    [
      player,
    ],
  );
  useEffect(() => {
    if (!playing) {
      return;
    }
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const next = player.position();
      if (next !== undefined && now - last >= 30) {
        update(next);
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [
    player,
    playing,
    update,
  ]);
  const toggle = useCallback(() => {
    const current = player.position();
    if (current !== undefined) {
      update(current);
      player.stop();
      setState("paused");
      return;
    }
    const { end, start } = controls.settings;
    setError("");
    setState("starting");
    const failed = (message: string) => {
      setError(message);
      setState("paused");
    };
    try {
      player.play(position.current >= end ? start : position.current, controls, {
        ended: (at) => {
          update(at);
          setState("paused");
        },
        failed,
        started: () => setState("playing"),
      });
    } catch (cause) {
      player.stop();
      failed(cause instanceof Error ? cause.message : "Audio playback failed.");
    }
  }, [
    controls,
    player,
    update,
  ]);
  const seek = (target: number) => {
    const next = Math.min(controls.settings.end, Math.max(controls.settings.start, target));
    player.seek(next);
    update(next);
  };
  return {
    analysers: player.analysers,
    error,
    frame,
    playing,
    seek,
    starting: state === "starting",
    toggle,
  };
};

export { useTransport };
