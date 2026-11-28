import { makePeaks } from "../scope/peaks.ts";
import { frequencyBins, inspectSpectrum } from "./analyse.ts";
import type { Slice, Work } from "./protocol.ts";
import { createRenderer, outputFrames } from "./stretch.ts";
import { encodePcm } from "./wav.ts";

let channels: Float32Array[] = [];
let rate = 0;
const renderers = new Map<
  string,
  {
    key: string;
    render: ReturnType<typeof createRenderer>;
  }
>();
const read = (kind: string, slice: Slice, length: number) => {
  const { settings, hold, offset } = slice;
  const key = JSON.stringify([
    settings,
    hold,
  ]);
  let cached = renderers.get(kind);
  if (cached?.key !== key) {
    cached = {
      key,
      render: createRenderer(channels, settings, rate, hold),
    };
    renderers.set(kind, cached);
  }
  const total = outputFrames(settings);
  if (!slice.loop || hold !== undefined) {
    return cached.render(offset, length);
  }
  const head = cached.render(offset % total, length);
  const first = head[0]?.length ?? 0;
  if (first === length) {
    return head;
  }
  const cycle = cached.render(0, Math.min(length - first, total));
  return head.map((channel, index) => {
    const out = new Float32Array(length);
    out.set(channel);
    const repeat = cycle[index];
    if (repeat?.length) {
      for (let i = first; i < length; i += repeat.length) {
        out.set(repeat.subarray(0, length - i), i);
      }
    }
    return out;
  });
};
globalThis.addEventListener("message", (event: MessageEvent<Work>) => {
  const job = event.data;
  const port = event.ports[0];
  if (!port) {
    return;
  }
  try {
    switch (job.kind) {
      case "load": {
        channels = job.channels;
        rate = job.rate;
        renderers.clear();
        const peaks = channels.map(makePeaks);
        port.postMessage(
          {
            value: peaks,
          },
          peaks.flatMap((levels) => levels.map((level) => level.bins.buffer)),
        );
        break;
      }
      case "inspect": {
        const spectrum = inspectSpectrum(read("inspect", job, frequencyBins * 2));
        port.postMessage(
          {
            value: spectrum,
          },
          [
            spectrum.buffer,
          ],
        );
        break;
      }
      case "audio": {
        // Read the old tail before switching the cached grain bank to the edited parameters.
        const old = job.previous
          ? read("audio", job.previous, Math.min(job.length, Math.ceil(rate * 0.012)))
          : undefined;
        const data = read("audio", job, job.length);
        if (old) {
          for (const [ch, target] of data.entries()) {
            const tail = old[ch];
            if (!tail) {
              continue;
            }
            for (let i = 0; i < tail.length; i++) {
              const mix = i / Math.max(1, tail.length - 1);
              target[i] = (tail[i] ?? 0) * (1 - mix) + (target[i] ?? 0) * mix;
            }
          }
        }
        port.postMessage(
          {
            value: data,
          },
          data.map((channel) => channel.buffer),
        );
        break;
      }
      case "pcm": {
        const bytes = encodePcm(read("pcm", job, job.length), job.depth);
        port.postMessage(
          {
            value: bytes,
          },
          [
            bytes.buffer,
          ],
        );
        break;
      }
      default:
        break;
    }
  } catch (error) {
    port.postMessage({
      error: error instanceof Error ? error.message : "Audio processing failed.",
    });
  } finally {
    port.close();
  }
});
