import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = "https://github.com/Solarion63/HarnMasterV3.5.2";
const manifest = JSON.parse(fs.readFileSync(path.join(root, "system.json"), "utf8"));
assert.equal(manifest.url, repo);
assert.equal(manifest.bugs, repo + "/issues");
assert.equal(manifest.id, "hm3");
assert.equal(manifest.authors?.[0]?.name, "Solarion63");
assert.equal(manifest.authors[0].url, repo);
for (const name of ["Toasty", "Valcorin"]) {
  assert.ok(manifest.authors.some(author => author.name === name), "Missing original author: " + name);
}
assert.match(manifest.version, /^\d+\.\d+\.\d+(?:-rc\.\d+)?$/);
assert.equal(manifest.manifest, repo + (manifest.version.includes("-rc.") ?
  "/releases/download/hm3-prerelease-channel/system.json" : "/releases/latest/download/system.json"));
assert.equal(manifest.download, repo + "/releases/download/v" + manifest.version + "/hm3-" + manifest.version + ".zip");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const p = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(p) : [p];
  });
}
const problems = [];
const check = (file, regex, reason) => {
  const content = fs.readFileSync(file, "utf8");
  for (const match of content.matchAll(regex)) {
    problems.push(path.relative(root, file) + ": " + reason + " " + match[0]);
  }
};
const obsolete = /https?:\/\/(?:www\.)?(?:github\.com\/toastygm(?:\/|\b)|toastygm\.github\.io\b|casualinsight\.com\b|foundryvtt\.com\/packages\/hm3(?:\/|["'\s]))/gi;
for (const file of ["README.md", "WALKTHROUGH.md", ...walk(path.join(root,"docs"))].map(p=>path.resolve(root,p))) {
  if (/\.md$/i.test(file)) check(file, obsolete, "obsolete project URL");
}
for (const dir of ["css","scss","templates","module","lib"]) {
  for (const file of walk(path.join(root,dir))) {
    if (!/\.(?:css|scss|html|js|mjs)$/i.test(file)) continue;
    check(file, obsolete, "obsolete project URL");
    check(file, /(?:url\(\s*["']?|@import\s+["']|(?:src|href)\s*=\s*["']|\bfetch\(\s*["']|\bimport\(\s*["'])(?:https?:)?\/\/[^\s"'<>)]*/gi, "remote resource or link");
  }
}
for (const file of walk(path.join(root,"packs","system-help","_source"))) {
  if (!file.endsWith(".json")) continue;
  const doc = JSON.parse(fs.readFileSync(file,"utf8"));
  for (const url of (JSON.stringify(doc).match(/https?:\/\/[^\s"'<>\\)]+/gi) || [])) {
    if (url !== repo && !url.startsWith(repo + "/")) problems.push(path.relative(root,file)+": external Help URL "+url);
  }
}
for (const file of ["Martel-Regular.ttf","Martel-ExtraBold.ttf","Roboto-Variable.ttf","Martel-OFL.txt","Roboto-OFL.txt"]) {
  assert.ok(fs.statSync(path.join(root,"fonts",file)).size > 0, "Missing local font/license "+file);
}
assert.deepEqual(problems, [], "Repository independence violations");
console.log("Repository independence checks passed (manifest, known obsolete URLs, static runtime references, Help sources, local fonts).");
