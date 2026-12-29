// Reverse the order of the lines in a file.
//
// Only LF (0x0A) separates lines. Every other byte -- CR, VT, FF, NUL,
// a UTF-8 BOM, multi-byte or astral characters, invalid UTF-8 -- is line
// content and is preserved byte-for-byte; nothing is trimmed or decoded.
//
// A trailing LF terminates the last line (no extra empty line after it).
// The last line may omit its LF; the output always ends each line with
// exactly one LF. An empty file produces an empty output.
//
// Grader mode (no arguments): read the single <id>.in file in /input and
// write the answer to /output/<id>.out. With one argument, treat it as
// the input path and write the answer to stdout (local testing).
const fs = require('node:fs');
const path = require('node:path');

const LF = 0x0a;

// Return a Buffer holding the input's lines in reverse order.
function reverseLines(input) {
  const len = input.length;
  if (len === 0) return Buffer.alloc(0);
  const endsWithLf = input[len - 1] === LF;

  // Sample LF density in the first chunk: it picks the scan strategy
  // below and estimates the line count so the offset table is presized.
  const sample = Math.min(len, 65536);
  let sampleLf = 0;
  for (let i = 0; i < sample; i++) {
    if (input[i] === LF) sampleLf++;
  }
  const estimatedLines = Math.ceil((len * sampleLf) / sample) + 2;
  let capacity = Math.max(1024, Math.min(estimatedLines, len + 1));
  let starts = new Uint32Array(capacity);
  let count = 0;
  starts[count++] = 0;

  // Collect the start offset of every line. Short lines favour a plain
  // byte loop; long lines favour native memchr via Buffer.indexOf.
  if (sample / (sampleLf + 1) <= 20) {
    for (let i = 0; i < len - 1; i++) {
      if (input[i] === LF) {
        if (count === capacity) {
          const grown = new Uint32Array(capacity * 2);
          grown.set(starts);
          starts = grown;
          capacity *= 2;
        }
        starts[count++] = i + 1;
      }
    }
  } else {
    let pos = 0;
    for (;;) {
      const i = input.indexOf(LF, pos);
      if (i === -1) break;
      pos = i + 1;
      if (pos < len) {
        if (count === capacity) {
          const grown = new Uint32Array(capacity * 2);
          grown.set(starts);
          starts = grown;
          capacity *= 2;
        }
        starts[count++] = pos;
      }
    }
  }

  // The output is the input bytes reordered, plus one LF when the last
  // line was not LF-terminated, so it can be allocated exactly once.
  const out = Buffer.allocUnsafe(len + (endsWithLf ? 0 : 1));
  let w = 0;
  for (let i = count - 1; i >= 0; i--) {
    const start = starts[i];
    const end = i + 1 < count ? starts[i + 1] : len;
    if (end - start === 1 && input[start] === LF) {
      // A run of empty lines stays a run of empty lines: fill it at once
      // instead of copying one byte per line.
      let j = i;
      while (j >= 0) {
        const s = starts[j];
        const e = j + 1 < count ? starts[j + 1] : len;
        if (e - s !== 1 || input[s] !== LF) break;
        j--;
      }
      out.fill(LF, w, w + (i - j));
      w += i - j;
      i = j + 1;
    } else {
      input.copy(out, w, start, end);
      w += end - start;
      if (i === count - 1 && !endsWithLf) out[w++] = LF;
    }
  }
  return out;
}

function main() {
  const arg = process.argv[2];
  if (arg !== undefined) {
    fs.writeSync(1, reverseLines(fs.readFileSync(arg)));
    return;
  }
  const names = fs.readdirSync('/input').filter((n) => n.endsWith('.in'));
  const name = names[0];
  const id = name.slice(0, -3);
  const result = reverseLines(fs.readFileSync(path.join('/input', name)));
  fs.mkdirSync('/output', { recursive: true });
  fs.writeFileSync(path.join('/output', id + '.out'), result);
}

main();
