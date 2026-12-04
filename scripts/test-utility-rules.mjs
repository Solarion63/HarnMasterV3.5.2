import assert from "node:assert/strict";
import { aeChanges, calcSkillBase, getAssocSkill } from "../module/utility.js";

// getAssocSkill must read V14 Item names directly (no legacy `.data` wrapper).
const skills = [
  { name: "Sword", system: {} },
  { name: "Dagger", system: {} }
];
assert.equal(getAssocSkill("sword", skills, "None"), "Sword", "exact match is case-insensitive");
assert.equal(getAssocSkill("Keltan [Dagger]", skills, "None"), "Dagger", "bracketed sub-skill must match");
assert.equal(getAssocSkill("Club", skills, "None"), "None", "no match returns the default");
assert.equal(getAssocSkill("Sword", [], "None"), "None", "empty skill list returns the default");

// calcSkillBase sunsign matching must ignore spaces around dual-sunsign separators.
const ABILITIES = [
  "strength", "stamina", "dexterity", "agility", "intelligence", "aura", "will",
  "eyesight", "hearing", "smell", "voice", "comeliness", "morality"
];

function skillFor(sunsign, formula) {
  const abilities = Object.fromEntries(ABILITIES.map(name => [name, { base: 12, modified: 12 }]));
  return {
    system: { skillBase: { formula, value: 0 } },
    actor: { system: { sunsign, abilities } }
  };
}

const formula = "@str, @dex, @agl, ulandus:2, aralius";
const cases = [
  ["Ulandus", 14, "single sunsign"],
  ["Aralius", 13, "single sunsign without explicit modifier"],
  ["Ulandus-Aralius", 14, "dash-separated cusp"],
  ["Ulandus / Aralius", 14, "slash-separated cusp with spaces takes the larger bonus"],
  ["Angberelius / Aralius", 13, "second sign after a spaced separator must match"],
  ["  Aralius  ", 13, "surrounding whitespace is ignored"],
  ["Nadai", 12, "non-matching sunsign adds no bonus"],
  ["", 12, "blank sunsign adds no bonus"]
];

for (const [sunsign, expected, label] of cases) {
  const item = skillFor(sunsign, formula);
  calcSkillBase(item);
  assert.equal(item.system.skillBase.isFormulaValid, true, `${label}: formula must be valid`);
  assert.equal(item.system.skillBase.value, expected, `${label}: "${sunsign}"`);
}

// aeChanges must label Foundry V14 string change types instead of reporting "custom".
const effectWith = changes => ({ changes });
assert.equal(
  aeChanges(effectWith([{ key: "system.eph.itemDMLMod", type: "add", value: "Longbow:10" }])),
  "Longbow DML + 10",
  "named-weapon add change"
);
assert.equal(
  aeChanges(effectWith([{ key: "system.eph.itemAMLMod", type: "add", value: "Arrow (Longbow):-5" }])),
  "Arrow (Longbow) AML - 5",
  "negative named-weapon add change"
);
assert.equal(
  aeChanges(effectWith([{ key: "system.eph.meleeAMLMod", type: "add", value: "5" }])),
  "Melee Attacks + 5",
  "configured key add change"
);
assert.equal(aeChanges(effectWith([{ key: "system.eph.fatigue", type: "subtract", value: "2" }])), "Fatigue - 2");
assert.equal(aeChanges(effectWith([{ key: "system.eph.move", type: "multiply", value: "2" }])), "Move x 2");
assert.equal(aeChanges(effectWith([{ key: "system.endurance", type: "override", value: "10" }])), "Endurance = 10");
assert.equal(aeChanges(effectWith([{ key: "system.endurance", type: "upgrade", value: "10" }])), "Endurance >= 10");
assert.equal(aeChanges(effectWith([{ key: "system.endurance", type: "downgrade", value: "10" }])), "Endurance <= 10");
assert.equal(aeChanges(effectWith([{ key: "system.endurance", type: "custom", value: "10" }])), "Endurance custom");
assert.equal(aeChanges(effectWith([])), "No Changes");

console.log("Utility rules regression tests passed.");
