import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const roots = ["src", "supabase"];
const emojiPattern = /[\p{Extended_Pictographic}\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;
const skips = new Set(["node_modules", ".next", ".git"]);

const hits = [];

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (skips.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(path);
      continue;
    }
    if (!/\.(ts|tsx|js|jsx|mjs|css|sql|md|json)$/.test(entry.name)) continue;
    const text = await readFile(path, "utf8");
    const lines = text.split(/\r?\n/);
    lines.forEach((line, index) => {
      if (emojiPattern.test(line)) {
        hits.push(`${relative(process.cwd(), path)}:${index + 1}`);
      }
    });
  }
}

for (const root of roots) {
  await walk(root);
}

if (hits.length > 0) {
  console.error("Emoji found:");
  for (const hit of hits) console.error("  " + hit);
  process.exit(1);
}

console.log("No emojis found in src/ or supabase/.");
