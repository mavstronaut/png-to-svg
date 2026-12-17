import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bin = path.join(root, "bin", "png2svg");

function hasPotrace() {
  try {
    execFileSync("potrace", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// A 64x64 transparent PNG with a solid black square in the middle.
async function makeIcon(file) {
  const square = await sharp({
    create: { width: 32, height: 32, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } },
  }).png().toBuffer();
  await sharp({
    create: { width: 64, height: 64, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: square, left: 16, top: 16 }])
    .png()
    .toFile(file);
}

function run(args) {
  return spawnSync(process.execPath, [bin, ...args], { encoding: "utf-8" });
}

test("prints help and fails with no files", () => {
  const res = run([]);
  assert.equal(res.status, 1);
  assert.match(res.stdout, /Usage: png2svg/);
});

test("rejects unknown options", () => {
  const res = run(["--nope"]);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /Unknown option/);
});

test("converts a PNG into an SVG and a TSX component", { skip: !hasPotrace() && "potrace not installed" }, async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "png2svg-"));
  const input = path.join(dir, "test-box.png");
  await makeIcon(input);

  const res = run([input]);
  assert.equal(res.status, 0, res.stderr);

  const svg = readFileSync(path.join(dir, "test-box.svg"), "utf-8");
  assert.match(svg, /viewBox="0 0 64 64"/);
  assert.match(svg, /<path /);
  assert.match(svg, /currentColor/);

  const tsx = readFileSync(path.join(dir, "TestBox.tsx"), "utf-8");
  assert.match(tsx, /export function TestBox/);
});

test("handles uppercase .PNG and --no-tsx with an output folder", { skip: !hasPotrace() && "potrace not installed" }, async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "png2svg-"));
  const input = path.join(dir, "Logo.PNG");
  await makeIcon(input);
  const out = path.join(dir, "out", "icons");

  const res = run([input, "--no-tsx", "-o", out]);
  assert.equal(res.status, 0, res.stderr);
  assert.ok(existsSync(path.join(out, "Logo.svg")), "expected Logo.svg, not Logo.PNG.svg");
  assert.ok(!existsSync(path.join(out, "Logo.tsx")));
});

test("exits non-zero when a file is missing", { skip: !hasPotrace() && "potrace not installed" }, () => {
  const res = run([path.join(tmpdir(), "does-not-exist.png")]);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /File not found/);
});
