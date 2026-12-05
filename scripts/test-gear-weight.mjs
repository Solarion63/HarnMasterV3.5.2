import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calcCarriedGearWeight } from "../module/actor/actor-derived-rules.js";

const gear = (type, weight, quantity, { container = "on-person", isCarried = true, id } = {}) => ({
  id,
  type,
  system: { weight, quantity, container, isCarried }
});

assert.equal(calcCarriedGearWeight([]), 0, "no items weigh nothing");
assert.equal(calcCarriedGearWeight(undefined), 0, "missing items weigh nothing");

assert.equal(
  calcCarriedGearWeight([
    gear("weapongear", 4, 1),
    gear("missilegear", 0.1, 12),
    gear("armorgear", 8, 1),
    gear("miscgear", 0.5, 3)
  ]),
  14.7,
  "carried on-person gear of every gear type counts weight x quantity, rounded to two decimals"
);

assert.equal(
  calcCarriedGearWeight([gear("miscgear", 5, 1, { isCarried: false })]),
  0,
  "uncarried on-person gear does not count"
);

assert.equal(
  calcCarriedGearWeight([
    { type: "skill", system: { weight: 99, quantity: 1, container: "on-person", isCarried: true } },
    { type: "injury", system: {} }
  ]),
  0,
  "non-gear items do not count"
);

const pack = gear("containergear", 2, 1, { id: "pack1", isCarried: true });
const chest = gear("containergear", 20, 1, { id: "chest1", isCarried: false });
assert.equal(
  calcCarriedGearWeight([
    pack,
    chest,
    gear("miscgear", 3, 2, { container: "pack1", isCarried: false }),
    gear("miscgear", 10, 1, { container: "chest1", isCarried: true }),
    gear("miscgear", 7, 1, { container: "missing", isCarried: true })
  ]),
  8,
  "contents count only when their container is carried, and gear in a missing container does not count"
);

// The weight must not depend on the current user's permission on the Actor:
// non-owner clients previously saw 0 weight and 0 encumbrance.
const actorSource = readFileSync(new URL("../module/actor/actor.js", import.meta.url), "utf8");
const calcStart = actorSource.indexOf("calcTotalGearWeight() {");
assert.ok(calcStart >= 0, "Actor.calcTotalGearWeight() must exist");
const calcBody = actorSource.slice(calcStart, actorSource.indexOf("\n    }", calcStart));
assert.ok(!/isOwner/.test(calcBody), "calcTotalGearWeight() must not skip non-owner clients");
assert.ok(calcBody.includes("calcCarriedGearWeight(this.items)"), "calcTotalGearWeight() must use the shared helper");

console.log("Gear weight regression tests passed.");
