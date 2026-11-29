import { expect, test } from "bun:test";
import { createAudioOutput } from "./output.ts";

test("preloading cannot claim the playback context before the first gesture, and replay replaces an interrupted device", async () => {
  let tappingPlay = false;
  const devices: {
    activated: boolean;
    state: string;
  }[] = [];
  const output = createAudioOutput(() => {
    const device = {
      activated: tappingPlay,
      close: () => {
        device.state = "closed";
        return Promise.resolve();
      },
      decodeAudioData: () => Promise.resolve({}),
      state: "suspended",
    };
    devices.push(device);
    return device as unknown as AudioContext;
  });
  const data = new ArrayBuffer(0);
  await output.decode(data);
  expect(devices[0]?.state).toBe("closed");

  tappingPlay = true;
  const first = output.forPlayback();
  expect(devices[1]?.activated).toBe(true);
  tappingPlay = false;
  await output.decode(data);
  expect(devices).toHaveLength(2);
  const device = devices[1];
  if (!device) {
    throw new Error("Missing playback device");
  }
  device.state = "interrupted";
  tappingPlay = true;
  expect(output.forPlayback()).not.toBe(first);
  expect(device.state).toBe("closed");
  expect(devices[2]?.activated).toBe(true);
  output.close();
});
