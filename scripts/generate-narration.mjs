// Regenerates public/audio/*.m4a from src/narration.json using the macOS `say` voice named there.
import { execFileSync } from "node:child_process";
import { readFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const n = JSON.parse(readFileSync(new URL("../src/narration.json", import.meta.url)));
const out = new URL("../public/audio/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const items = { welcome: n.welcome, ...n.chapters };
for (const [name, text] of Object.entries(items)) {
  const aiff = join(tmpdir(), `${name}.aiff`);
  execFileSync("say", ["-v", n.voice, "-r", "165", "-o", aiff, text]);
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-c", "1", "-b", "64000", aiff, join(out, `${name}.m4a`)]);
  rmSync(aiff);
}
