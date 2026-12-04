#!/usr/bin/env node
// Migrate the bundled photographs to R2 and register them in the gallery.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const root = path.join(__dirname, "..");
const imageDir = path.join(root, "public", "images");
const types = { ".jpeg": "image/jpeg", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const files = fs.readdirSync(imageDir).filter(file => types[path.extname(file).toLowerCase()]).sort();
const target = process.argv.includes("--local") ? "--local" : "--remote";

function wrangler(...args) {
  execFileSync("npx", ["--no-install", "wrangler", ...args, target], { cwd: root, stdio: "inherit" });
}

function category(stem) {
  if (stem.startsWith("annual-function-")) return "annual-function";
  if (stem.startsWith("independence-day-")) return "independence-day";
  if (stem.startsWith("flag-hoisting-")) return "flag-ceremony";
  if (stem.startsWith("chief-guest-")) return "leadership";
  return "life-at-nhs";
}

const literal = value => "'" + value.replaceAll("'", "''") + "'";
const statements = [];
for (const file of files) {
  const key = "images/" + file;
  const ext = path.extname(file);
  const stem = path.basename(file, ext);
  wrangler("r2", "object", "put", "nhs-bagodar-files/" + key,
    "--file", path.join(imageDir, file), "--content-type", types[ext.toLowerCase()]);
  statements.push(
    `INSERT INTO gallery_images (stem, r2_key, category) VALUES (${literal(stem)}, ${literal(key)}, ${literal(category(stem))})`,
    "ON CONFLICT(stem) DO UPDATE SET r2_key = excluded.r2_key WHERE gallery_images.r2_key IS NULL;",
  );
}

if (statements.length) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nhs-gallery-"));
  try {
    const sql = path.join(dir, "gallery.sql");
    fs.writeFileSync(sql, statements.join("\n"));
    wrangler("d1", "execute", "nhs-bagodar-db", "--file", sql);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
