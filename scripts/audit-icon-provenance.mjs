import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const UPSTREAM_COMMIT = "82d948812bfe3f269ef8f731dcdb07b08160edc4";
const digest = value => createHash("sha256").update(value).digest("hex");
const attr = (tag, name) => {
  const m = tag.match(new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([\"'])(.*?)\\1", "s"));
  return m?.[2] ?? null;
};

// Remove comments until none remain, so nested or overlapping markers such as
// "<!<!---->--" cannot leave a comment opener behind after a single pass.
// "--!>" is accepted as a comment end because HTML parsers treat it as one.
function stripComments(text) {
  let previous;
  do {
    previous = text;
    text = text.replace(/<!--[\s\S]*?--!?>/g, "");
  } while (text !== previous);
  return text;
}

// Deliberately restricted to simple path-only SVGs. Do not claim matches for
// transforms, clipping, external resources, CSS, or unsupported geometry.
export function geometry(svg) {
  const clean = stripComments(svg).replace(/<\?xml[^?]*\?>/g, "").trim();
  // Any comment marker left after stripping is malformed markup: reject it.
  if (/<!(?:--|DOCTYPE|ENTITY)|--!?>|&|<\s*(?!\/?(?:svg|path)\b)[a-z]/i.test(clean)) return null;
  const root = clean.match(/^<svg\b[^>]*>/i)?.[0];
  if (!root || !/<\/svg>\s*$/i.test(clean)) return null;
  const viewBox = attr(root, "viewBox")?.trim().split(/[\s,]+/).map(Number);
  if (!viewBox || viewBox.length !== 4 || viewBox.some(v => !Number.isFinite(v)) ||
      viewBox[2] <= 0 || viewBox[3] <= 0) return null;
  if (/\b(?:transform|style|class|clip-path|mask|filter|href|stroke(?:-[\w-]+)?|fill-rule|opacity|fill-opacity|display|visibility|preserveAspectRatio)\s*=/i.test(clean)) return null;
  const paths = [];
  for (const match of clean.matchAll(/<path\b[^>]*>/gi)) {
    const d = attr(match[0], "d");
    if (!d) return null;
    // Tokenize without altering command case or numerical meaning.
    const tokens = d.match(/[AaCcHhLlMmQqSsTtVvZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
    if (!tokens || d.replace(/[AaCcHhLlMmQqSsTtVvZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?|[\s,]/g, "")) return null;
    paths.push(tokens.join(" "));
  }
  if (!paths.length) return null;
  // Only remove the known Game-Icons full-canvas background path, and only
  // when it is the first of multiple paths in its canonical 512x512 viewBox.
  const background = viewBox.join(" ") === "0 0 512 512" &&
    paths.length > 1 && paths[0] === "M 0 0 h 512 v 512 H 0 z";
  const foreground = background ? paths.slice(1) : paths;
  return { key: digest(JSON.stringify([viewBox, foreground])), background };
}

function files(root) {
  const result = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const path = join(root, entry.name);
    if (entry.isDirectory()) result.push(...files(path));
    else if (entry.isFile() && /\.svg$/i.test(entry.name)) result.push(path);
  }
  return result.sort();
}
const portable = (root, path) => relative(root, path).split(sep).join("/");
function indexAdd(index, key, item) {
  if (!index.has(key)) index.set(key, []);
  index.get(key).push(item);
}
export function compare(localRoot, upstreamRoot) {
  const exact = new Map(), shape = new Map();
  for (const path of files(upstreamRoot)) {
    const bytes = readFileSync(path), svg = bytes.toString("utf8"), g = geometry(svg);
    const item = { path: portable(upstreamRoot, path), sha256: digest(bytes), geometry: g };
    indexAdd(exact, item.sha256, item);
    if (g) indexAdd(shape, g.key, item);
  }
  if (!exact.size) throw new Error("Upstream SVG inventory is empty.");
  return files(localRoot).map(path => {
    const bytes = readFileSync(path), sha256 = digest(bytes), g = geometry(bytes.toString("utf8"));
    const identical = exact.get(sha256) ?? [];
    const similar = g ? shape.get(g.key) ?? [] : [];
    const candidates = identical.length ? identical : similar;
    const status = candidates.length > 1 ? "ambiguous" :
      identical.length === 1 ? "exact" : similar.length === 1 ? "geometry-candidate" :
      g ? "unmatched" : "unsupported";
    return { path: portable(localRoot, path), sha256, status,
      candidates: candidates.map(x => ({ path: x.path, sha256: x.sha256,
        backgroundRemoved: Boolean(x.geometry?.background && !g?.background) })) };
  });
}

function git(root, args) {
  const result = spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });
  if (result.status !== 0) throw new Error("Cannot verify upstream Git checkout: " + (result.stderr || result.error));
  return result.stdout.trim();
}

function main() {
  const [upstreamArg, outputArg, localArg = "images/icons/svg"] = process.argv.slice(2);
  if (!upstreamArg || !outputArg) throw new Error("Usage: node scripts/audit-icon-provenance.mjs <pinned-game-icons-checkout> <report.json> [local-svg-dir]");
  const upstream = resolve(upstreamArg), local = resolve(localArg);
  if (git(upstream, ["rev-parse", "HEAD"]) !== UPSTREAM_COMMIT ||
      git(upstream, ["status", "--porcelain", "--untracked-files=all"])) {
    throw new Error("Upstream checkout must be clean and pinned to " + UPSTREAM_COMMIT);
  }
  const rows = compare(local, upstream);
  if (!rows.length) throw new Error("Local SVG inventory is empty.");
  const counts = {};
  for (const row of rows) counts[row.status] = (counts[row.status] ?? 0) + 1;
  writeFileSync(resolve(outputArg), JSON.stringify({ upstreamCommit: UPSTREAM_COMMIT, counts, rows }, null, 2) + "\n", { flag: "wx" });
  console.log(JSON.stringify(counts));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
