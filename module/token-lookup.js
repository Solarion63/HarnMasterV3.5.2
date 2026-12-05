/**
 * Token lookups that do not depend on which Scene the current client is viewing.
 *
 * `canvas.tokens.get(id)` only searches the viewed Scene, so a player looking
 * at another Scene could not use chat-card buttons for tokens elsewhere. These
 * helpers return the canvas Token placeable when the token is on the viewed
 * Scene, and otherwise the TokenDocument from whichever Scene holds it.
 *
 * Both expose `id`, `name`, `actor` and `isOwner`. Code that needs a canvas
 * position (`center`, range measurement) must still check for a placeable;
 * use `tokenDocument()` where a TokenDocument is required.
 */

/**
 * @param {string|null|undefined} tokenId Token id stored on a chat card or speaker.
 * @param {object} [options]
 * @param {string|null} [options.sceneId] Scene to search first, such as the chat message's speaker Scene.
 * @returns {object|null} Token placeable, TokenDocument, or null when no Scene holds the token.
 */
export function resolveToken(tokenId, { sceneId = null } = {}) {
  if (!tokenId) return null;

  const placeable = globalThis.canvas?.tokens?.get?.(tokenId);
  if (placeable) return placeable;

  const scenes = globalThis.game?.scenes;
  if (!scenes) return null;

  const preferred = [sceneId, globalThis.game?.combat?.scene?.id].filter(Boolean);
  for (const id of new Set(preferred)) {
    const document = scenes.get(id)?.tokens?.get(tokenId);
    if (document) return document.object ?? document;
  }

  for (const scene of scenes) {
    const document = scene.tokens?.get(tokenId);
    if (document) return document.object ?? document;
  }

  return null;
}

/**
 * @param {string|null|undefined} tokenId Token id.
 * @param {object} [options] See `resolveToken()`.
 * @returns {Actor|null} The token's Actor, or null.
 */
export function resolveTokenActor(tokenId, options = {}) {
  return resolveToken(tokenId, options)?.actor ?? null;
}

/**
 * Resolve the Actor a chat speaker represents: the speaker's token on any Scene
 * (its Scene first), otherwise the speaker's Actor.
 *
 * @param {object|null|undefined} speaker Chat speaker data.
 * @returns {Actor|null} The Actor, or null.
 */
export function resolveSpeakerActor(speaker) {
  if (!speaker) return null;
  if (speaker.token) {
    const actor = resolveTokenActor(speaker.token, { sceneId: speaker.scene ?? null });
    if (actor) return actor;
  }
  return speaker.actor ? globalThis.game?.actors?.get(speaker.actor) ?? null : null;
}

/**
 * @param {object|null|undefined} token Token placeable or TokenDocument.
 * @returns {object|null} The TokenDocument.
 */
export function tokenDocument(token) {
  return token?.document ?? token ?? null;
}

/**
 * Find the speaker Scene of the chat message containing an element, to search
 * that Scene first when resolving the card's token ids.
 *
 * @param {Element|null|undefined} element An element inside a rendered chat message.
 * @returns {string|null} Scene id, or null.
 */
export function sceneIdForChatElement(element) {
  const messageId = element?.closest?.("[data-message-id]")?.dataset?.messageId;
  if (!messageId) return null;
  return globalThis.game?.messages?.get(messageId)?.speaker?.scene ?? null;
}

/**
 * Resolve a token id from a chat card, warning the user when it cannot be found.
 *
 * @param {string|null|undefined} tokenId Token id from the card.
 * @param {string} role Label for the warning, such as "Attacker".
 * @param {Element|null} [element] Element inside the chat message, used to prefer its Scene.
 * @returns {object|null} Token placeable, TokenDocument, or null.
 */
export function resolveCardToken(tokenId, role, element = null) {
  const token = resolveToken(tokenId, { sceneId: sceneIdForChatElement(element) });
  if (!token) globalThis.ui?.notifications?.warn(`${role} token could not be found in any scene.`);
  return token;
}
