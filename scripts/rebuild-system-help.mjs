import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { compilePack } from "@foundryvtt/foundryvtt-cli";
import { ClassicLevel } from "classic-level";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pack = path.join(root, "packs", "system-help");
const scratch = await fs.mkdtemp(path.join(os.tmpdir(), "hm3-help-"));
const prepared = path.join(scratch, "prepared");
const compiled = path.join(scratch, "compiled");
const backup = path.join(scratch, "backup");
await fs.mkdir(backup);
const repo = "https://github.com/Solarion63/HarnMasterV3.5.2";

try {
  execFileSync(process.execPath, [path.join(root, "scripts/prepare-system-help.mjs"),
    path.join(pack, "_source"), prepared], { stdio: "inherit" });
  await compilePack(prepared, compiled, { log: true });
  const db = new ClassicLevel(compiled, { valueEncoding: "utf8" });
  await db.open();
  let count = 0;
  let welcome = false;
  try {
    for await (const [key, value] of db.iterator()) {
      if (String(key).startsWith("!journal!")) count++;
      if (String(key).startsWith("!journal.pages!CT4P5XgVp0c0oz2a.") && String(value).includes(repo)) welcome = true;
      for (const url of String(value).match(/https?:\/\/[^\s"'<>\\)]+/gi) || []) {
        if (url !== repo && !url.startsWith(repo + "/")) throw Error("External Help URL: " + url);
      }
    }
  } finally { await db.close(); }
  if (count !== 20 || !welcome) throw Error("Unexpected compiled Help content");
  const previous = (await fs.readdir(pack, { withFileTypes: true })).filter(x => x.isFile()).map(x => x.name);
  const next = (await fs.readdir(compiled, { withFileTypes: true })).filter(x => x.isFile() && !["LOG", "LOG.old", "LOCK"].includes(x.name)).map(x => x.name);
  for (const name of previous) await fs.copyFile(path.join(pack, name), path.join(backup, name));
  try {
    for (const name of previous) await fs.unlink(path.join(pack, name));
    for (const name of next) await fs.copyFile(path.join(compiled, name), path.join(pack, name));
  } catch (error) {
    for (const name of next) await fs.rm(path.join(pack, name), { force: true });
    for (const name of previous) await fs.copyFile(path.join(backup, name), path.join(pack, name));
    throw error;
  }
  console.log("Rebuilt and verified System Help. Review git status; commit only packs/system-help.");
} finally {
  await fs.rm(scratch, { recursive: true, force: true });
}
