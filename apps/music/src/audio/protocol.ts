import type { PeakLevel } from "../scope/peaks.ts";
import type { StretchSettings } from "./stretch.ts";
import type { Depth } from "./wav.ts";

interface Slice {
  offset: number;
  settings: StretchSettings;
  loop?: boolean | undefined;
  hold?: number | undefined;
}
type Work =
  | {
      kind: "load";
      channels: Float32Array<ArrayBuffer>[];
      rate: number;
    }
  | ({
      kind: "audio";
      length: number;
      previous?: Slice | undefined;
    } & Slice)
  | ({
      kind: "inspect";
    } & Slice)
  | ({
      kind: "pcm";
      length: number;
      depth: Depth;
    } & Slice);
interface Results {
  audio: Float32Array<ArrayBuffer>[];
  load: PeakLevel[][];
  inspect: Float32Array<ArrayBuffer>;
  pcm: Uint8Array<ArrayBuffer>;
}

export type { Results, Slice, Work };
