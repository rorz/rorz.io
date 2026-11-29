interface PlaybackNavigator extends Navigator {
  readonly audioSession?: {
    type: string;
  };
}

const createAudioOutput = (createContext = () => new AudioContext()) => {
  let context: AudioContext | undefined;
  let suspendTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  const close = () => {
    globalThis.clearTimeout(suspendTimer);
    const previous = context;
    context = undefined;
    previous?.close().catch(() => undefined);
  };
  const decode = async (data: ArrayBuffer) => {
    if (context) {
      return await context.decodeAudioData(data);
    }
    // Preload at the device sample rate without retaining a pre-gesture output.
    const decoder = createContext();
    try {
      return await decoder.decodeAudioData(data);
    } finally {
      await decoder.close();
    }
  };
  const forPlayback = () => {
    globalThis.clearTimeout(suspendTimer);
    const session = (navigator as PlaybackNavigator).audioSession;
    if (session) {
      // On iPhone, an ambient Web Audio session follows the ringer switch.
      try {
        session.type = "playback";
      } catch (error) {
        globalThis.reportError(error);
      }
    }
    if (context && context.state !== "running" && context.state !== "suspended") {
      close();
    }
    context ??= createContext();
    return context;
  };
  const release = () => {
    // Let the stop fade finish, then release the device to other audio apps.
    suspendTimer = globalThis.setTimeout(() => {
      if (context?.state === "running") {
        context.suspend().catch(() => undefined);
      }
    }, 30);
  };
  return {
    close,
    decode,
    forPlayback,
    release,
  };
};

export { createAudioOutput };
