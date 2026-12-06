// news-image-20261206 entry: copies the drawn 6 December 2026 news image
// (entry.png beside this file) to /output/entry.png, then reports on
// stderr whether the picture is inside the gate's limits (PNG, at most
// 1 MiB and 1024x1024). The gate itself refuses an out-of-limits picture;
// this program copies either way so a local run shows the problem first.
//
// Run outside the grader's container with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("./entry.png", import.meta.url);
const OUT = join(process.env.MAKEFUN_OUTPUT_DIR ?? "/output", "entry.png");

const buf = readFileSync(SRC);
const bytes = statSync(SRC).size;
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = buf.length >= 24 && pngMagic.every((v, i) => buf[i] === v);
let width = 0;
let height = 0;
let whole = false;
if (isPng) {
  width = buf.readUInt32BE(16);
  height = buf.readUInt32BE(20);
  // A whole PNG ends with its IEND chunk (12 bytes: length 0, "IEND", CRC),
  // so the type field sits 8..4 bytes before the end.
  whole =
    buf.length >= 12 &&
    buf.subarray(buf.length - 8, buf.length - 4).toString("ascii") ===
      "IEND";
}
if (!isPng) console.error("entry.png is not a PNG");
if (isPng && !whole) console.error("entry.png is truncated (no IEND chunk)");
if (bytes > 1048576)
  console.error(`entry.png is ${bytes} bytes (gate max 1048576)`);
if (width > 1024 || height > 1024)
  console.error(`entry.png is ${width}x${height} (gate max 1024x1024)`);
if (isPng && whole && bytes <= 1048576 && width <= 1024 && height <= 1024)
  console.error(
    `entry.png OK: ${bytes} bytes, ${width}x${height} pixels, whole PNG`,
  );

copyFileSync(SRC, OUT);
