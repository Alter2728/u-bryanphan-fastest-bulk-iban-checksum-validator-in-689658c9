// Fastest Bulk IBAN Checksum Validator (Node 22, main.ts).
// Reads the single /input/<id>.in file, writes /output/<id>.out.
// MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the directories (grade-local).
//
// One pass over the raw input bytes; no line strings are ever built. Each
// line is scanned in three phases: the two leading letters (the country
// code, or XX when either of the first two non-space characters is not an
// ASCII letter), the two check digits, then the body. Spaces are skipped
// and a-z is folded to A-Z with `c | 32` as bytes arrive. The body feeds a
// running mod-97 accumulator: a digit appends one decimal digit (x10), a
// letter appends its two-digit value 10-35 (x100), reduced mod 97 only
// when the accumulator passes 10^7, which keeps it a small integer.
// Moving the first four characters to the end appends exactly six expanded
// digits (two letters, two digits), so the rearranged number is
// body * 10^6 + head and 10^6 mod 97 = 27: a line of 15..34 non-space
// characters matching the pattern is valid iff (body * 27 + head) % 97
// is 1. As soon as a line is known invalid (bad leading characters, a
// letter among the check digits, a non-alphanumeric byte, or a 35th
// character) the scan jumps straight to the next newline with
// Buffer.indexOf. Answers are written byte by byte into a preallocated
// buffer, grown only if a test of mostly empty lines needs more room.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const b = readFileSync(inDir + '/' + name);
const n = b.length;

let out = Buffer.allocUnsafe(n > 64 ? n : 64);
let o = 0;
let i = 0;

while (i < n) {
  let cc0 = 88; // 'X'
  let cc1 = 88;
  let head = 0; // expanded value of the first four characters
  let body = 0; // running mod-97 accumulator for characters 5..
  let ok = true;
  let ended = false; // the line's LF was already consumed
  let pos = 0; // non-space characters seen

  // Phase 1: two leading ASCII letters.
  while (pos < 2) {
    const c = b[i++];
    if (c === 32) continue;
    if (c === 10 || c === undefined) { ok = false; ended = true; break; }
    const lc = c | 32;
    if (lc < 97 || lc > 122) { ok = false; cc0 = 88; cc1 = 88; break; }
    if (pos === 0) cc0 = lc - 32; else cc1 = lc - 32;
    head = head * 100 + (lc - 87);
    pos++;
  }
  // Phase 2: two check digits.
  if (ok) {
    while (pos < 4) {
      const c = b[i++];
      if (c === 32) continue;
      if (c === 10 || c === undefined) { ok = false; ended = true; break; }
      if (c < 48 || c > 57) { ok = false; break; }
      head = head * 10 + (c - 48);
      pos++;
    }
  }
  // Phase 3: the body, at most 30 more characters.
  if (ok) {
    let rem = 30;
    for (;;) {
      const c = b[i++];
      if (c >= 48 && c <= 57) {
        body = body * 10 + (c - 48);
        if (body > 10000000) body %= 97;
        if (--rem < 0) { ok = false; break; }
      } else if (c === 32) {
        continue;
      } else {
        const lc = c | 32;
        if (lc >= 97 && lc <= 122) {
          body = body * 100 + (lc - 87);
          if (body > 10000000) body %= 97;
          if (--rem < 0) { ok = false; break; }
        } else if (c === 10 || c === undefined) {
          break;
        } else {
          ok = false;
          break;
        }
      }
    }
    pos = 34 - rem;
  }
  if (!ok && !ended) {
    // Skip the rest of the line in one native search.
    const nl = b.indexOf(10, i);
    i = nl < 0 ? n : nl + 1;
  }

  if (pos < 2) { cc0 = 88; cc1 = 88; }
  const valid = ok && pos >= 15 && (body * 27 + head) % 97 === 1;
  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  out[o++] = cc0;
  out[o++] = cc1;
  out[o++] = 32;
  if (valid) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  }
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
