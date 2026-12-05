import { resolveToken, tokenDocument } from "./token-lookup.js";
const { renderTemplate } = foundry.applications.handlebars;

const processingMessages = new Set();

function rootsFromRender(html) {
  if (!html) return [];
  if (html instanceof HTMLElement || html instanceof DocumentFragment) return [html];
  if (Array.isArray(html)) return html.filter(root => root?.querySelectorAll);
  if (typeof html.length === "number") return Array.from(html).filter(root => root?.querySelectorAll);
  return html.querySelectorAll ? [html] : [];
}

function findWeapon(actor, name) {
  if (!actor || !name) return null;
  return actor.items.find(item =>
    ["weapongear", "missilegear"].includes(item.type) && item.name === name
  ) ?? null;
}

async function unequipBrokenWeapon(weapon) {
  // Without an active GM, the card author resolves the check and may not own
  // the other combatant's weapon; report it instead of failing the update.
  if (!weapon.isOwner) {
    ui.notifications.warn(`${weapon.name} broke, but you do not own it; a GM must unequip it.`);
    return false;
  }
  await weapon.update({ "system.isEquipped": false });
  const unequipped = weapon.system.isEquipped === false;
  if (!unequipped) {
    console.warn(`HM3 | ${weapon.name} broke but still reports isEquipped=${weapon.system.isEquipped}.`);
  }
  return unequipped;
}

async function createBreakCard({ token, weapon, roll, broke, unequipped, title }) {
  const data = {
    title,
    tokenName: token.name,
    weaponName: weapon.name,
    weaponQuality: Number(weapon.system.weaponQuality) || 0,
    weaponBroke: broke,
    weaponUnequipped: unequipped,
    rollValue: roll.total,
    actorId: token.actor.id
  };
  const content = await renderTemplate("systems/hm3/templates/chat/weapon-break-card.html", data);
  await ChatMessage.create({
    user: game.user.id,
    speaker: ChatMessage.getSpeaker({ token: tokenDocument(token) }),
    content: content.trim(),
    style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    sound: CONFIG.sounds.dice,
    rolls: [roll]
  });
}

async function resolveWeaponBreak(message, card) {
  const sceneId = message.speaker?.scene ?? null;
  const attacker = resolveToken(card.dataset.atkTokenId, { sceneId });
  const defender = resolveToken(card.dataset.defTokenId, { sceneId });
  if (!attacker || !defender) {
    throw new Error("HM3 | Weapon-break tokens could not be resolved in any scene.");
  }

  const attackWeapon = findWeapon(attacker.actor, card.dataset.attackWeapon);
  const defendWeapon = findWeapon(defender.actor, card.dataset.defendWeapon);
  if (!attackWeapon || !defendWeapon) {
    throw new Error("HM3 | Weapon-break weapons could not be resolved from the Block result.");
  }

  const attackQuality = Number(attackWeapon.system.weaponQuality) || 0;
  const defendQuality = Number(defendWeapon.system.weaponQuality) || 0;
  const attackRoll = await new Roll("3d6").evaluate();
  const defendRoll = await new Roll("3d6").evaluate();

  let attackBroke = false;
  let defendBroke = false;
  if (attackQuality <= defendQuality) {
    attackBroke = attackRoll.total > attackQuality;
    defendBroke = !attackBroke && defendRoll.total > defendQuality;
  } else {
    defendBroke = defendRoll.total > defendQuality;
    attackBroke = !defendBroke && attackRoll.total > attackQuality;
  }

  const attackUnequipped = attackBroke ? await unequipBrokenWeapon(attackWeapon) : false;
  const defendUnequipped = defendBroke ? await unequipBrokenWeapon(defendWeapon) : false;

  await createBreakCard({
    token: attacker,
    weapon: attackWeapon,
    roll: attackRoll,
    broke: attackBroke,
    unequipped: attackUnequipped,
    title: "Attack Weapon Break Check"
  });
  await createBreakCard({
    token: defender,
    weapon: defendWeapon,
    roll: defendRoll,
    broke: defendBroke,
    unequipped: defendUnequipped,
    title: "Defend Weapon Break Check"
  });

  await message.setFlag("hm3", "weaponBreakResolved", {
    attackWeaponId: attackWeapon.id,
    defendWeaponId: defendWeapon.id,
    attackBroke,
    defendBroke,
    attackUnequipped,
    defendUnequipped
  });
}

/**
 * One client resolves each check. The active GM can unequip either combatant's
 * weapon and flag any message, so it resolves when present; otherwise the
 * author of the Block result does.
 */
function isWeaponBreakResolver(message) {
  const activeGM = game.users.activeGM;
  if (activeGM) return activeGM.isSelf;
  return message.author?.id === game.user.id;
}

// Chat logs re-render on load; do not resolve old, unresolved Block results then.
const RESOLVE_WINDOW_MS = 5 * 60 * 1000;

function shouldResolve(message, card) {
  if (!game.settings.get("hm3", "weaponDamage")) return false;
  if (!isWeaponBreakResolver(message)) return false;
  if (Date.now() - (Number(message.timestamp) || 0) > RESOLVE_WINDOW_MS) return false;
  if (message.getFlag("hm3", "weaponBreakResolved")) return false;
  if (!card.dataset.defense?.startsWith("Block w/ ")) return false;
  return card.dataset.resultDesc === "Attack blocked.";
}

Hooks.on("renderChatMessageHTML", (message, html) => {
  if (processingMessages.has(message.id)) return;

  for (const root of rootsFromRender(html)) {
    const card = root.matches?.(".hm3.chat-card") ? root : root.querySelector?.(".hm3.chat-card");
    if (!card || !shouldResolve(message, card)) continue;

    processingMessages.add(message.id);
    resolveWeaponBreak(message, card)
      .catch(async error => {
        console.error("HM3 | Weapon-break resolution failed", error);
        ui.notifications.error("Weapon-break check failed. See the console for details.");
        try {
          await message.unsetFlag("hm3", "weaponBreakResolved");
        } catch (_flagError) {
          // The local processing guard still prevents duplicate execution this render cycle.
        }
      })
      .finally(() => processingMessages.delete(message.id));
    break;
  }
});
