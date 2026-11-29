import { useCallback, useEffect, useRef, useState } from "react";
import type { PeakLevel } from "../scope/peaks.ts";
import { createEngine } from "./engine.ts";
import { createAudioOutput } from "./output.ts";
import { type AudioSample, glassStudy } from "./samples.ts";

type Replacement = File | AudioSample | "browse";
interface Source {
  buffer: AudioBuffer;
  audio: ReturnType<typeof createAudioOutput>;
  engine: ReturnType<typeof createEngine>;
  id: number;
  inputChannels: number;
  name: string;
  sampleUrl: string | undefined;
  peaks: PeakLevel[][];
}
const stereoMix = async (buffer: AudioBuffer) => {
  if (buffer.numberOfChannels <= 2) {
    return buffer;
  }
  const mix = new OfflineAudioContext(2, buffer.length, buffer.sampleRate);
  const input = mix.createBufferSource();
  input.buffer = buffer;
  input.connect(mix.destination);
  input.start();
  return await mix.startRendering();
};

const useSource = () => {
  const [source, setSource] = useState<Source>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [audio] = useState(createAudioOutput);
  const previous = useRef<Source | undefined>(undefined);
  const pending = useRef<AbortController | undefined>(undefined);
  const sequence = useRef(0);
  const open = useCallback(
    async (input: File | AudioSample = glassStudy) => {
      pending.current?.abort();
      const controller = new AbortController();
      pending.current = controller;
      const id = ++sequence.current;
      setLoading(true);
      setError("");
      let engine: ReturnType<typeof createEngine> | undefined;
      try {
        let data: ArrayBuffer;
        if (input instanceof File) {
          data = await input.arrayBuffer();
        } else {
          const response = await fetch(input.url, {
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new Error(`Could not open ${input.name}. Choose another sample or audio file.`);
          }
          data = await response.arrayBuffer();
        }
        controller.signal.throwIfAborted();
        const decoded = await audio.decode(data);
        controller.signal.throwIfAborted();
        const buffer = await stereoMix(decoded);
        controller.signal.throwIfAborted();
        engine = createEngine();
        const abortEngine = engine;
        controller.signal.addEventListener("abort", () => abortEngine.close(), {
          once: true,
        });
        const channels = Array.from(
          {
            length: buffer.numberOfChannels,
          },
          (_, i) => buffer.getChannelData(i).slice(),
        );
        const peaks = await engine.request(
          {
            channels,
            kind: "load",
            rate: buffer.sampleRate,
          },
          channels.map((ch) => ch.buffer),
        );
        controller.signal.throwIfAborted();
        const next = {
          audio,
          buffer,
          engine,
          id,
          inputChannels: decoded.numberOfChannels,
          name: input.name,
          peaks,
          sampleUrl: input instanceof File ? undefined : input.url,
        };
        previous.current?.engine.close();
        previous.current = next;
        pending.current = undefined;
        setSource(next);
      } catch (cause) {
        engine?.close();
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error && cause.name !== "EncodingError"
              ? cause.message
              : "This audio file could not be decoded. Try WAV, FLAC, MP3, or AAC.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [
      audio,
    ],
  );
  useEffect(() => {
    open();
    return () => {
      pending.current?.abort();
      previous.current?.engine.close();
      audio.close();
    };
  }, [
    audio,
    open,
  ]);
  return {
    error,
    loading,
    open,
    source,
  };
};

export { type Replacement, type Source, useSource };
