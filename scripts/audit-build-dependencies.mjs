import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const levels = new Set(["high", "critical"]);
const severities = new Set(["info", "low", "moderate", "high", "critical"]);

export function evaluateAudit(report) {
  const vulnerabilities = report?.vulnerabilities;
  if (!vulnerabilities || typeof vulnerabilities !== "object" || Array.isArray(vulnerabilities)) {
    throw new Error("npm audit returned invalid or missing vulnerability data");
  }
  const entries = Object.entries(vulnerabilities);
  for (const [name, item] of entries) {
    if (!item || !severities.has(item.severity)) throw new Error("Invalid npm audit severity: " + name);
  }
  const high = entries.filter(([, item]) => levels.has(item.severity));
  if (high.length) throw new Error("High/critical npm audit vulnerabilities: " + high.map(([name]) => name).sort().join(", "));
}

function main() {
  const result = spawnSync("npm", ["audit", "--json", "--audit-level=high"], {
    encoding: "utf8", maxBuffer: 16 * 1024 * 1024
  });
  if (result.error || (result.status !== 0 && result.status !== 1) || !result.stdout) {
    throw new Error("npm audit could not run: " + (result.error?.message ?? result.stderr ?? result.status));
  }
  let data;
  try { data = JSON.parse(result.stdout); } catch {
    throw new Error("npm audit did not return valid JSON");
  }
  if (data.error) throw new Error("npm audit API error: " + JSON.stringify(data.error));
  evaluateAudit(data);
  if (result.status !== 0) throw new Error("npm audit exited unsuccessfully");
  console.log("npm audit: no high/critical vulnerabilities.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
