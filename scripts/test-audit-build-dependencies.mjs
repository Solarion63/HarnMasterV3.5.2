import assert from "node:assert/strict";
import { evaluateAudit } from "./audit-build-dependencies.mjs";

assert.doesNotThrow(() => evaluateAudit({ vulnerabilities: {} }));
assert.doesNotThrow(() => evaluateAudit({ vulnerabilities: { example: { severity: "moderate" } } }));
for (const severity of ["high", "critical"]) {
  for (const name of ["braces", "other"]) {
    assert.throws(() => evaluateAudit({ vulnerabilities: { [name]: { severity } } }), /High\/critical/);
  }
}
for (const report of [null, {}, { vulnerabilities: [] }, { vulnerabilities: { example: {} } }]) {
  assert.throws(() => evaluateAudit(report), /invalid/i);
}
console.log("Strict security audit regression tests passed");
