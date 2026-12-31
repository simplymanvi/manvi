import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const archive = path.join(root, "archive");
const mediaDir = path.join(root, "public", "media");
const manifestPath = path.join(root, "content", "stories.json");
const outputPath = path.join(root, "content", "media.json");

const widths = [640, 1200, 2000];
const quality = 82;
const trimmedStories = new Set([
  "exhibition-huron",
  "office-aime-simone",
  "sicky-altered",
  "visore-euphoria",
  "british-vogue",
  "up-in-the-attic",
]);

sharp.cache(false);
sharp.concurrency(2);

const { stories } = JSON.parse(await fs.readFile(manifestPath, "utf8"));
const previous = existsSync(outputPath) ? JSON.parse(await fs.readFile(outputPath, "utf8")) : {};

function frameName(index) {
  return String(index + 1).padStart(2, "0");
}

async function prepare(source, slug) {
  const input = sharp(source, { limitInputPixels: false, unlimited: true, failOn: "none" }).rotate();
  const normalized = await input.toColourspace("srgb").png({ compressionLevel: 0 }).toBuffer();
  if (!trimmedStories.has(slug)) return normalized;
  return sharp(normalized).trim({ threshold: 24 }).png({ compressionLevel: 0 }).toBuffer();
}

async function dominantColour(buffer) {
  const { dominant } = await sharp(buffer).resize(64, 64, { fit: "inside" }).stats();
  return `#${[dominant.r, dominant.g, dominant.b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

async function renderFrame(slug, source, index) {
  const name = frameName(index);
  const cached = previous[slug]?.find((frame) => frame.source === source);
  const targets = widths.map((width) => path.join(mediaDir, slug, `${name}-${width}.webp`));
  if (cached && cached.name === name && targets.every((target) => existsSync(target))) return cached;

  const buffer = await prepare(path.join(archive, source), slug);
  const { width, height } = await sharp(buffer).metadata();
  const variants = [];
  for (const target of widths) {
    const size = Math.min(target, width);
    if (variants.some(([, actual]) => actual === size)) continue;
    await sharp(buffer)
      .resize({ width: size, kernel: "lanczos3" })
      .webp({ quality, effort: 5, smartSubsample: true })
      .toFile(path.join(mediaDir, slug, `${name}-${target}.webp`));
    variants.push([target, size]);
  }
  return {
    source,
    name,
    width,
    height,
    colour: await dominantColour(buffer),
    variants,
  };
}

async function runPool(tasks, limit) {
  const results = new Array(tasks.length);
  let cursor = 0;
  async function worker() {
    while (cursor < tasks.length) {
      const current = cursor++;
      results[current] = await tasks[current]();
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

const output = {};
for (const story of stories) {
  await fs.mkdir(path.join(mediaDir, story.slug), { recursive: true });
  const tasks = story.frames.map((source, index) => () => renderFrame(story.slug, source, index));
  output[story.slug] = await runPool(tasks, Math.max(2, Math.floor(os.cpus().length / 2)));
  await fs.writeFile(outputPath, JSON.stringify({ ...previous, ...output }, null, 1));
  console.log(`${story.slug}: ${output[story.slug].length} frames`);
}

const known = new Set(stories.map((story) => story.slug));
const pruned = Object.fromEntries(Object.entries(output).filter(([slug]) => known.has(slug)));
await fs.writeFile(outputPath, JSON.stringify(pruned, null, 1));
