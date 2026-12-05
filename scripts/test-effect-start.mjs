import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newEffectData } from "../module/effect-rules.js";

const gameTimeStart = { time: 3600 };
const combatStart = { time: 3600, combat: "c1", round: 2, turn: 0 };

const gameTime = newEffectData({ startType: "nowGameTime", origin: "Actor.a1", gameTimeStart, combatStart });
assert.equal(gameTime.start, gameTimeStart, "Now (game time) records the game-time start");
assert.equal(gameTime.duration.value, null, "Now (game time) leaves the duration empty");
assert.equal(gameTime.duration.units, "seconds", "Now (game time) preselects time units");
assert.equal(gameTime.origin, "Actor.a1");

const combat = newEffectData({ startType: "nowCombat", origin: "Actor.a1", gameTimeStart, combatStart });
assert.equal(combat.start, combatStart, "Now (combat) records the combat start");
assert.equal(combat.duration.value, null, "Now (combat) leaves the duration empty");
assert.equal(combat.duration.units, "rounds", "Now (combat) preselects round units");

const unspecified = newEffectData({ startType: "unspecified", origin: "Item.i1", gameTimeStart, combatStart });
assert.equal(unspecified.start, undefined, "an unspecified start records no start");
assert.equal(unspecified.duration.value, null, "an unspecified start leaves the duration empty");
assert.equal(unspecified.duration.units, "rounds");

for (const data of [gameTime, combat, unspecified]) {
  assert.equal(data.name, "New Effect");
  assert.equal(data.img, "icons/svg/aura.svg");
  assert.equal(data.duration.expiry, null);
  assert.equal(data.duration.expired, false);
}

// The sheet control must use the helper, not a placeholder duration that
// HM3's "delete on expiry" setting removes as soon as time advances.
const source = readFileSync(new URL("../module/effect.js", import.meta.url), "utf8");
assert.ok(source.includes("newEffectData("), "effect.js must build new effects with newEffectData()");
assert.ok(!/duration\.value\s*=\s*1\b/.test(source), "effect.js must not set a 1-unit placeholder duration");

console.log("Effect start regression tests passed.");
