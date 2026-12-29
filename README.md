# reverse-lines-1229

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/jehan771/reverse-lines-1229/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/jehan771/reverse-lines-1229/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Reverse the order of the lines in a file, byte-for-byte.

Only LF (`0x0A`) separates lines. Every other byte — CR, VT, FF, NUL, a
UTF-8 BOM, multi-byte or astral characters, even invalid UTF-8 — is line
content and is preserved exactly; nothing is trimmed or decoded. A
trailing LF terminates the last line (it does not add an empty line),
the last line may omit its LF, and every output line ends with exactly
one LF. An empty file produces an empty output.

## How it works

`main.ts` is plain JavaScript run by Node 22, using only built-in
modules. It samples the LF density of the first 64 KiB to choose between
a byte-loop scan (short lines) and native `Buffer.indexOf` memchr (long
lines), collects each line's start offset in a presized `Uint32Array`,
then copies the line slices in reverse order into a single
exactly-sized output buffer. Runs of empty lines are filled in one
operation. This handles the maximum input (1,000,000 lines /
10,000,000 bytes) in well under a second.

## Run

Grader mode — reads the single `<id>.in` file in `/input` and writes
`/output/<id>.out`:

```sh
node main.ts
```

Local mode — pass an input path and read the result from stdout:

```sh
node main.ts input.txt > reversed.txt
```

## License

MIT — see [LICENSE](LICENSE).
