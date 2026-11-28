import { useEffect, useRef, useState } from "react";
import { outputFrames, type StretchSettings } from "./stretch.ts";
import type { Source } from "./use-source.ts";
import { type Depth, dataSize, wavHeader } from "./wav.ts";

const extension = /\.[^.]+$/u;
const MEMORY_LIMIT = 128 * 1024 ** 2;
interface SavePicker {
  showSaveFilePicker?: (options: {
    suggestedName: string;
    types: {
      accept: Record<string, string[]>;
      description: string;
    }[];
  }) => Promise<FileSystemFileHandle>;
}
const download = (parts: BlobPart[], name: string) => {
  const url = URL.createObjectURL(
    new Blob(parts, {
      type: "audio/wav",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  globalThis.setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

const useExport = (source: Source, onExported: () => void) => {
  const current = useRef<AbortController | undefined>(undefined);
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState<{
    text: string;
    failed: boolean;
  } | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  const cancel = () => {
    current.current?.abort();
    current.current = undefined;
    setProgress(null);
    setMessage(null);
  };
  const save = async (settings: StretchSettings, depth: Depth) => {
    if (current.current) {
      return;
    }
    const job = new AbortController();
    current.current = job;
    const { signal } = job;
    let stream: FileSystemWritableFileStream | undefined;
    const frames = outputFrames(settings);
    const { numberOfChannels: channels, sampleRate } = source.buffer;
    const bytes = dataSize(frames, channels, depth);
    const name = source.name.replace(extension, "") + "-" + settings.factor + "x.wav";
    const parts: BlobPart[] = [];
    setMessage(null);
    setProgress(0);
    try {
      const header = wavHeader(frames, channels, sampleRate, depth);
      if (bytes > MEMORY_LIMIT) {
        const picker = globalThis as SavePicker;
        if (!picker.showSaveFilePicker) {
          throw new Error(
            "This browser can download up to 128 MiB at once. Shorten the selection or use a browser with direct file saving.",
          );
        }
        const handle = await picker.showSaveFilePicker({
          suggestedName: name,
          types: [
            {
              accept: {
                "audio/wav": [
                  ".wav",
                ],
              },
              description: "WAV audio",
            },
          ],
        });
        signal.throwIfAborted();
        stream = await handle.createWritable();
      }
      const write = async (block: Uint8Array<ArrayBuffer>) => {
        signal.throwIfAborted();
        if (stream) {
          await stream.write(block);
        } else {
          parts.push(block);
        }
      };
      await write(header);
      for (let offset = 0; offset < frames; offset += 16_384) {
        signal.throwIfAborted();
        const length = Math.min(16_384, frames - offset);
        const block = await source.engine.request({
          depth,
          kind: "pcm",
          length,
          offset,
          settings,
        });
        await write(block);
        if (!signal.aborted) {
          setProgress((offset + length) / frames);
        }
      }
      if (bytes % 2) {
        await write(new Uint8Array(1));
      }
      signal.throwIfAborted();
      if (stream) {
        await stream.close();
        stream = undefined;
      } else {
        download(parts, name);
      }
      if (!signal.aborted) {
        onExported();
        setMessage({
          failed: false,
          text: "WAV exported.",
        });
      }
    } catch (error) {
      if (stream) {
        await stream.abort().catch(() => undefined);
      }
      if (!(signal.aborted || (error instanceof DOMException && error.name === "AbortError"))) {
        setMessage({
          failed: true,
          text: error instanceof Error ? error.message : "The WAV could not be saved.",
        });
      }
    } finally {
      if (current.current === job) {
        current.current = undefined;
        if (!signal.aborted) {
          setProgress(null);
        }
      }
    }
  };
  return {
    cancel,
    message,
    progress,
    save,
  };
};

export { useExport };
