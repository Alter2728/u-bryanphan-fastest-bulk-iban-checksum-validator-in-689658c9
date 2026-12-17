# u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Alter2728/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Alter2728/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Single-pass byte scanner validating IBAN mod-97 checksums in pure Node — no line strings, early invalid-line skip.

`main.ts` reads the single `/input/<id>.in` file and writes one `<CC> VALID` / `<CC> INVALID` line (or `XX INVALID` when the first two non-space characters are not both ASCII letters) per input line to `/output/<id>.out`. It scans the raw input bytes once in three phases per line — the two leading letters, the two check digits, then the body — skipping spaces and folding `a-z` to `A-Z` with `c | 32` as bytes arrive, so no line strings, regexes, or `BigInt`s are ever built. The body feeds a running mod-97 accumulator (a digit appends ×10, a letter appends its two-digit value 10–35 as ×100), reduced only when it passes 10^7 so it stays a small integer. Moving the first four characters to the end appends exactly six expanded digits, so the rearranged number is `body * 10^6 + head` and `10^6 mod 97 = 27`: a 15–34 character line matching the pattern is valid iff `(body * 27 + head) % 97 === 1`. The moment a line is known invalid — bad leading characters, a letter among the check digits, a non-alphanumeric byte, or a 35th character — the scan jumps to the next newline with `Buffer.indexOf`, and answers are written byte by byte into a preallocated buffer. On the kit's ~95,000-line practice test the transform takes ~21 ms locally (median, in-process) versus ~27 ms for a generic table-driven loop, and it passes all three public examples (grade-local 100/100).

## Run it

```sh
mkdir -p /tmp/in /tmp/out && cp your-ibans.txt /tmp/in/case.in
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/case.out
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=6e6p7qpw&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
