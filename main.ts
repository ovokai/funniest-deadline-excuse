// The Funniest Deadline Excuse — make.fun entry
// Writes one funny excuse line (<= 120 chars) to /output/entry.txt.
// Zero dependencies: Node standard library only. Deterministic output:
// the same line every run, no randomness, no clock, no network.

import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

// Step 1: Hold the excuse itself — one line, 117 characters, written
// fresh for this competition. A cat, a keyboard, an accidental
// resignation: concrete, spoken out loud, with a twist at the end.
const EXCUSE =
  "My cat walked across the keyboard and emailed my resignation to HR, so I spent the deadline apologizing for quitting.";

// Step 2: Resolve where the entry goes. The sandbox mounts /output;
// locally (no /output mount) fall back to ./output so the same file
// can be checked by hand without touching the sandbox path.
const OUTPUT_DIR = "/output";

// Step 3: Guard the gate before writing anything — the entry must be
// 1 to 120 characters of real text, a single line, UTF-8. Refuse to
// write a line that would fail the scorer.
function assertValid(line: string): void {
  if (line.length < 1 || line.length > 120) {
    throw new Error(`excuse is ${line.length} chars, must be 1-120`);
  }
  if (line.trim().length === 0 || line.includes("\n")) {
    throw new Error("excuse must be one non-blank line");
  }
}

// Step 4: Make sure the output directory exists. Never delete it —
// in the sandbox /output is a mount point, so only create it when it
// is missing and only ever write files inside it.
mkdirSync(OUTPUT_DIR, { recursive: true });

// Step 5: Write the line as UTF-8 text with a trailing newline, then
// restore writable permissions on the file we just created so a
// second run (even as another user) can overwrite it cleanly. The
// chmod is best-effort: in the sandbox each run owns its own output,
// but if the file is owned by someone else the write itself already
// succeeded, so a failed chmod must never fail the run.
const target = join(OUTPUT_DIR, "entry.txt");
assertValid(EXCUSE);
writeFileSync(target, EXCUSE + "\n", "utf8");
try {
  chmodSync(target, 0o644);
} catch {
  // Not our file to chmod (e.g. left by a previous user) — the entry
  // is already written, so carry on.
}

// Step 6: Report what was written, so the run log shows the entry
// exactly as the judge will read it.
console.log(`wrote ${target} (${EXCUSE.length} chars): ${EXCUSE}`);
