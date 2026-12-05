import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  resolveCardToken,
  resolveSpeakerActor,
  resolveToken,
  resolveTokenActor,
  sceneIdForChatElement,
  tokenDocument
} from "../module/token-lookup.js";

class Collection extends Map {
  constructor(entries = []) {
    super(entries.map(entry => [entry.id, entry]));
  }

  // Like Foundry's Collection, iterate values rather than [key, value] pairs.
  [Symbol.iterator]() {
    return this.values();
  }
}

const actor = (id, name) => ({ id, name });
const tokenDoc = (id, name, tokenActor, sceneName) => ({ id, name, actor: tokenActor, object: null, parent: { name: sceneName } });
const scene = (id, tokens) => ({ id, tokens: new Collection(tokens) });

const viewedActor = actor("a-viewed", "Viewed Actor");
const otherActor = actor("a-other", "Other Actor");
const combatActor = actor("a-combat", "Combat Actor");
const baseActor = actor("a-base", "Base Actor");

// A placeable on the viewed scene, with a canvas position.
const viewedDoc = tokenDoc("tViewed", "Viewed", viewedActor, "Viewed Scene");
const viewedPlaceable = { id: "tViewed", name: "Viewed", actor: viewedActor, document: viewedDoc, center: { x: 50, y: 50 } };
viewedDoc.object = viewedPlaceable;

// The same token id exists on two other scenes; the preferred scene must win.
const otherDoc = tokenDoc("tAway", "Away (other)", otherActor, "Other Scene");
const combatDoc = tokenDoc("tAway", "Away (combat)", combatActor, "Combat Scene");

const warnings = [];
globalThis.ui = { notifications: { warn: message => warnings.push(message) } };
globalThis.canvas = { tokens: new Collection([viewedPlaceable]) };
globalThis.game = {
  scenes: new Collection([
    scene("sViewed", [viewedDoc]),
    scene("sOther", [otherDoc]),
    scene("sCombat", [combatDoc])
  ]),
  combat: { scene: { id: "sCombat" } },
  actors: new Collection([baseActor]),
  messages: new Collection([{ id: "m1", speaker: { scene: "sOther" } }])
};

// Viewed scene: the canvas placeable is returned.
assert.equal(resolveToken("tViewed"), viewedPlaceable, "a token on the viewed scene resolves to its placeable");
assert.equal(tokenDocument(viewedPlaceable), viewedDoc, "tokenDocument() unwraps a placeable");

// Other scenes: the TokenDocument is returned, preferring the given scene, then the combat scene.
assert.equal(resolveToken("tAway", { sceneId: "sOther" }), otherDoc, "the requested scene is searched first");
assert.equal(resolveToken("tAway"), combatDoc, "without a scene hint, the active combat's scene is searched first");
assert.equal(tokenDocument(otherDoc), otherDoc, "tokenDocument() returns a TokenDocument unchanged");
assert.equal(resolveTokenActor("tAway", { sceneId: "sOther" }), otherActor, "resolveTokenActor() returns the token's Actor");

globalThis.game.combat = null;
assert.ok([otherDoc, combatDoc].includes(resolveToken("tAway")), "with no combat, any scene holding the token is used");

assert.equal(resolveToken(""), null, "an empty id resolves to null");
assert.equal(resolveToken("missing"), null, "an unknown id resolves to null");
assert.equal(resolveTokenActor("missing"), null, "an unknown id has no Actor");

// Speakers: token on any scene first, then the speaker's Actor.
assert.equal(resolveSpeakerActor({ scene: "sOther", token: "tAway", actor: "a-base" }), otherActor, "speaker token on another scene resolves");
assert.equal(resolveSpeakerActor({ token: "tViewed" }), viewedActor, "speaker token without a scene still resolves");
assert.equal(resolveSpeakerActor({ scene: "sOther", token: "missing", actor: "a-base" }), baseActor, "falls back to the speaker Actor");
assert.equal(resolveSpeakerActor({ actor: "a-base" }), baseActor, "speaker Actor alone resolves");
assert.equal(resolveSpeakerActor({}), null, "an empty speaker has no Actor");
assert.equal(resolveSpeakerActor(null), null, "a missing speaker has no Actor");

// Chat elements: the containing message's speaker scene is used.
const element = { closest: selector => (selector === "[data-message-id]" ? { dataset: { messageId: "m1" } } : null) };
assert.equal(sceneIdForChatElement(element), "sOther", "the message's speaker scene is found");
assert.equal(sceneIdForChatElement({ dataset: {} }), null, "a plain dataset object (macro API) has no scene");
assert.equal(sceneIdForChatElement(null), null, "no element has no scene");

warnings.length = 0;
assert.equal(resolveCardToken("tAway", "Defender", element), otherDoc, "card tokens prefer the message's scene");
assert.equal(warnings.length, 0, "no warning when the token is found");
assert.equal(resolveCardToken("missing", "Defender", element), null);
assert.deepEqual(warnings, ["Defender token could not be found in any scene."], "a missing card token warns once");

// Chat-card handlers must not go back to viewed-scene-only lookups.
const root = new URL("../module/", import.meta.url);
for (const file of [
  "combat-defense-v14.js",
  "combat-counterstrike-v14.js",
  "combat-dta-v14.js",
  "combat-consequences-v14.js",
  "weapon-break-v14.js",
  "dice-v14.js",
  "shock-workflow-v14.js"
]) {
  const source = readFileSync(new URL(file, root), "utf8");
  assert.ok(!source.includes("canvas.tokens.get("), `${file} must resolve tokens with token-lookup.js, not canvas.tokens.get()`);
}

const hm3 = readFileSync(new URL("hm3.js", root), "utf8");
const initiativeHook = hm3.slice(hm3.indexOf('Hooks.on("preCreateCombatant"'), hm3.indexOf("});", hm3.indexOf('Hooks.on("preCreateCombatant"')));
assert.ok(initiativeHook.includes("combatant.actor"), "initiative must use combatant.actor");
assert.ok(!initiativeHook.includes("canvas.tokens.get("), "initiative must not depend on the viewed scene");

const actorSource = readFileSync(new URL("actor/actor.js", root), "utf8");
const chatAction = actorSource.slice(actorSource.indexOf("static async _onChatCardAction"), actorSource.indexOf("case 'dta-attack'"));
assert.ok(!chatAction.includes("canvas.tokens.get("), "_onChatCardAction must not depend on the viewed scene");
assert.match(chatAction, /case 'injury':\s*\n\s*if \(!token\?\.actor\)/, "the injury action must check its token first");

// Weapon break: a player resolving the check could not unequip the GM's weapon.
const weaponBreak = readFileSync(new URL("weapon-break-v14.js", root), "utf8");
assert.match(weaponBreak, /game\.users\.activeGM/, "the active GM must resolve weapon-break checks when present");
assert.match(weaponBreak, /if \(!weapon\.isOwner\)/, "unequipping must skip weapons the resolver does not own");
assert.match(weaponBreak, /RESOLVE_WINDOW_MS/, "old Block results must not be resolved when the chat log re-renders");

console.log("Token lookup regression tests passed.");
