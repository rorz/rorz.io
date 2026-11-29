import type { Slice } from "./protocol.ts";
import { nextBlock, type PlaybackControls, sourceFrame } from "./timeline.ts";
import type { Source } from "./use-source.ts";

interface Scheduled {
  slice: Slice;
  node: AudioBufferSourceNode;
  time: number;
}
interface PlaybackEvents {
  started: () => void;
  ended: (at: number) => void;
  failed: (message: string) => void;
}
interface Voice {
  controls: PlaybackControls;
  dispose: () => void;
  jump: number | undefined;
  analysers: AnalyserNode[];
  gain: GainNode;
  nodes: Scheduled[];
  position: () => number;
}
const createPlayer = ({ audio, buffer, engine }: Source) => {
  let active: Voice | undefined;
  const rate = buffer.sampleRate;
  const stop = () => {
    const voice = active;
    if (!voice) {
      return;
    }
    active = undefined;
    voice.dispose();
    const now = voice.gain.context.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0, now, 0.002);
    for (const { node } of voice.nodes) {
      node.onended = () => node.disconnect();
      node.stop(now + 0.012);
    }
    globalThis.setTimeout(() => voice.gain.disconnect(), 30);
    audio.release();
  };
  const play = (
    frame: number,
    controls: PlaybackControls,
    { started, ended, failed }: PlaybackEvents,
  ) => {
    stop();
    const context = audio.forPlayback();
    const { settings } = controls;
    let cursor: Slice = {
      loop: controls.loop,
      offset: Math.round((frame - settings.start) * settings.factor),
      settings,
    };
    let completed = frame;
    let tail = 0;
    let busy = false;
    let clockRunning = false;
    const gain = context.createGain();
    gain.connect(context.destination);
    const split = context.createChannelSplitter(buffer.numberOfChannels);
    gain.connect(split);
    const analysers = Array.from(
      {
        length: buffer.numberOfChannels,
      },
      (_, ch) => {
        const analyser = context.createAnalyser();
        analyser.fftSize = 4096;
        analyser.smoothingTimeConstant = 0.45;
        split.connect(analyser, ch);
        return analyser;
      },
    );
    const nodes: Scheduled[] = [];
    const primer = context.createBufferSource();
    primer.buffer = context.createBuffer(1, 1, context.sampleRate);
    primer.connect(context.destination);
    const interrupted = () => {
      if (clockRunning && active === voice && context.state !== "running") {
        const at = voice.position();
        stop();
        ended(at);
      }
    };
    const deadline = globalThis.setTimeout(() => {
      if (active === voice) {
        fail(new Error("Audio didn’t start. Tap Play to retry."));
        audio.close();
      }
    }, 5000);
    const voice: Voice = {
      analysers,
      controls,
      dispose: () => {
        globalThis.clearTimeout(deadline);
        context.removeEventListener("statechange", interrupted);
        primer.onended = null;
        primer.disconnect();
      },
      gain,
      jump: undefined,
      nodes,
      position: () => {
        const current = nodes.findLast((block) => block.time <= context.currentTime);
        if (!current) {
          return completed;
        }
        const elapsed = Math.min(
          current.node.buffer?.length ?? 0,
          Math.max(0, (context.currentTime - current.time) * rate),
        );
        return sourceFrame(current.slice, elapsed);
      },
    };
    active = voice;
    const fail = (error: unknown) => {
      if (active === voice) {
        stop();
        failed(error instanceof Error ? error.message : "Audio playback failed.");
      }
    };
    const finish = (block: Scheduled, length: number) => () => {
      block.node.disconnect();
      if (active !== voice) {
        return;
      }
      nodes.splice(nodes.indexOf(block), 1);
      completed = sourceFrame(block.slice, length);
      pump();
    };
    const schedule = (channels: Float32Array<ArrayBuffer>[], slice: Slice, count: number) => {
      const block = context.createBuffer(channels.length, count, rate);
      for (const [channel, samples] of channels.entries()) {
        block.copyToChannel(samples, channel);
      }
      const node = context.createBufferSource();
      node.buffer = block;
      node.connect(gain);
      const time = Math.max(context.currentTime + 0.004, tail);
      const first = tail === 0;
      if (first) {
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(1, time + 0.004);
      }
      tail = time + count / rate;
      const scheduled = {
        node,
        slice,
        time,
      };
      nodes.push(scheduled);
      node.onended = finish(scheduled, count);
      node.start(time);
      if (first) {
        started();
      }
    };
    const pump = async () => {
      if (busy || active !== voice) {
        return;
      }
      busy = true;
      try {
        // Four 25 ms blocks provide a short editing latency and an audio-clock runway.
        while (active === voice && nodes.length < 4) {
          const plan = nextBlock(cursor, voice.controls, Math.round(rate * 0.025), voice.jump);
          voice.jump = undefined;
          if (plan.count === 0) {
            if (!nodes.length) {
              active = undefined;
              voice.dispose();
              gain.disconnect();
              audio.release();
              ended(completed);
            }
            break;
          }
          const samples = await engine.request({
            ...plan.slice,
            kind: "audio",
            length: plan.count,
            previous: plan.previous,
          });
          if (active !== voice) {
            return;
          }
          schedule(samples, plan.slice, plan.count);
          cursor = plan.next;
        }
      } catch (error) {
        fail(error);
      } finally {
        busy = false;
      }
    };
    context.addEventListener("statechange", interrupted);
    // Start a source inside the tap. Its end confirms the audio clock is actually moving.
    primer.onended = () => {
      globalThis.clearTimeout(deadline);
      clockRunning = true;
      primer.disconnect();
      pump();
    };
    primer.start();
    context.resume().catch(fail);
  };
  return {
    analysers: () => active?.analysers,
    configure: (controls: PlaybackControls) => {
      if (active) {
        active.controls = controls;
      }
    },
    play,
    position: () => active?.position(),
    seek: (frame: number) => {
      if (active) {
        active.jump = frame;
      }
    },
    stop,
  };
};

export { createPlayer };
