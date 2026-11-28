const timeAtFrame = (frame: number, origin: number, factor: number, rate: number) =>
  ((frame - origin) * factor) / rate;
const clock = (seconds: number, tenths = false) => {
  const ticks = Math.floor(Math.max(0, seconds) * 10 + 1e-7);
  const whole = Math.floor(ticks / 10);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60) % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  const mm = hours > 0 ? hours + ":" + pad(minutes) : pad(minutes);
  return mm + ":" + pad(whole % 60) + (tenths ? "." + (ticks % 10) : "");
};
const fileSize = (bytes: number) =>
  bytes < 1024 ** 2 ? Math.ceil(bytes / 1024) + " KiB" : (bytes / 1024 ** 2).toFixed(1) + " MiB";
const khz = (rate: number) => Number((rate / 1000).toFixed(2)) + " kHz";
const signed = new Intl.NumberFormat("en", {
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
  useGrouping: false,
}).format;

export { clock, fileSize, khz, signed, timeAtFrame };
