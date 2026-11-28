import type { Results, Work } from "./protocol.ts";

const createEngine = () => {
  const worker = new Worker(new URL("./engine.worker.ts", import.meta.url), {
    type: "module",
  });
  const pending = new Set<(error: Error) => void>();
  let closed: Error | undefined;
  const close = (error = new Error("The audio file was closed.")) => {
    closed = error;
    worker.terminate();
    for (const reject of pending) {
      reject(error);
    }
  };
  worker.onerror = (event) => close(new Error(event.message || "The audio engine stopped."));
  worker.onmessageerror = () => close(new Error("The audio engine could not read its input."));
  const request = <T extends Work>(job: T, transfer: Transferable[] = []) =>
    new Promise<Results[T["kind"]]>((resolve, reject) => {
      if (closed) {
        reject(closed);
        return;
      }
      const { port1, port2 } = new MessageChannel();
      const finish = () => {
        port1.close();
        pending.delete(fail);
      };
      const fail = (error: Error) => {
        finish();
        reject(error);
      };
      pending.add(fail);
      port1.onmessage = (
        event: MessageEvent<
          | {
              error: string;
            }
          | {
              value: Results[T["kind"]];
            }
        >,
      ) => {
        finish();
        if ("error" in event.data) {
          reject(new Error(event.data.error));
        } else {
          resolve(event.data.value);
        }
      };
      try {
        worker.postMessage(job, [
          port2,
          ...transfer,
        ]);
      } catch (error) {
        fail(error instanceof Error ? error : new Error("Could not send audio to the engine."));
      }
    });
  return {
    close,
    request,
  };
};

export { createEngine };
