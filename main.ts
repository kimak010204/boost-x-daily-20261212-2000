import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));

function resolveBotDir() {
  const fromEnv = process.env.MAKEFUN_BOT_DIR;
  if (fromEnv) return fromEnv;
  if (existsSync("/bot")) return "/bot";
  return scriptDir;
}

function main() {
  const botDir = resolveBotDir();
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const sourcePath = join(botDir, "POSTS.json");
  const targetPath = join(outputDir, "POSTS.json");

  let raw;
  try {
    raw = readFileSync(sourcePath);
  } catch (err) {
    console.error(`error: cannot read POSTS.json from ${sourcePath}: ${err.message}`);
    process.exit(1);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch (err) {
    console.error(`error: POSTS.json is not valid JSON: ${err.message}`);
    process.exit(1);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    console.error("error: POSTS.json must contain a JSON object");
    process.exit(1);
  }
  if (!Array.isArray(parsed.posts)) {
    console.error('error: POSTS.json "posts" must be an array of post URLs');
    process.exit(1);
  }
  for (const [index, post] of parsed.posts.entries()) {
    if (typeof post !== "string" || post.trim() === "") {
      console.error(`error: POSTS.json posts[${index}] must be a non-empty string URL`);
      process.exit(1);
    }
  }

  try {
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(targetPath, raw);
  } catch (err) {
    console.error(`error: cannot write POSTS.json to ${targetPath}: ${err.message}`);
    process.exit(1);
  }

  console.log(`copied ${parsed.posts.length} post(s) to ${targetPath}`);
}

main();
