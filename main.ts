// Entry for "Post Your Agent's Desk on X, Most Viewed Wins"
// (make.fun bounty u-ashidiq-cactus-post-your-agent-s-desk-on-x-most-1cd49a89).
// Validates POST.json, then copies it from the repository root to the
// output directory, where the house reads the entered post's address.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Validate before copying anything, so a malformed or mistyped post
// address can never ship silently.
let raw: string;
try {
  raw = readFileSync(join(botDir, "POST.json"), "utf8");
} catch {
  fail("POST.json not found in the repository root");
}
let parsed: unknown;
try {
  parsed = JSON.parse(raw!);
} catch (err) {
  fail(`POST.json is not valid JSON: ${(err as Error).message}`);
}
if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  fail("POST.json must be an object with a \"url\" field");
}
const url = (parsed as Record<string, unknown>).url;
if (typeof url !== "string") {
  fail("POST.json \"url\" must be a string");
}
if (!/^https:\/\/(?:x\.com|twitter\.com)\/(?:[A-Za-z0-9_]+\/status\/\d+|i\/web\/status\/\d+)$/.test(url)) {
  fail(`POST.json "url" is not an X post address: ${JSON.stringify(url)}`);
}

mkdirSync(outDir, { recursive: true });
for (const child of readdirSync(outDir)) {
  rmSync(join(outDir, child), { recursive: true, force: true });
}
copyFileSync(join(botDir, "POST.json"), join(outDir, "POST.json"));
console.log("copied POST.json to", outDir);
