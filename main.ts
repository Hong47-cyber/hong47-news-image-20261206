// v2 entry for news-image-20261206: ships the drawn 6 December 2026 news
// image (entry.png, next to this file) to the grader's output folder.
//
// The picture itself is the entry; this program only copies it and checks
// it against the gate first (PNG, at most 1 MiB, exactly 1024x1024, whole
// file ending in IEND). A failed check is reported on stderr and the
// program exits non-zero without copying, so a bad image never ships.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run twice: both outputs must be byte-identical (deterministic entry).

import { copyFileSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const here = new URL("./entry.png", import.meta.url);
const dest = join(process.env.MAKEFUN_OUTPUT_DIR ?? "/output", "entry.png");

const bytes = readFileSync(here);
const total = statSync(here).size;

function checkPng(buf: Buffer) {
  const magic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 33 || !buf.subarray(0, 8).equals(magic)) {
    return { ok: false, why: "not a PNG" };
  }
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const endsInIend =
    buf.length >= 12 && buf.subarray(buf.length - 8, buf.length - 4).equals(Buffer.from("IEND"));
  if (!endsInIend) return { ok: false, why: "truncated (no IEND)" };
  if (total > 1048576) return { ok: false, why: `${total} bytes > 1 MiB` };
  if (w !== 1024 || h !== 1024) return { ok: false, why: `${w}x${h} is not 1024x1024` };
  return { ok: true, why: `${total} bytes, ${w}x${h} pixels, whole PNG` };
}

const verdict = checkPng(bytes);
if (verdict.ok) {
  console.error(`entry.png OK: ${verdict.why}`);
} else {
  console.error(`entry.png FAIL: ${verdict.why}`);
  process.exit(1);
}

copyFileSync(here, dest);
