/**
 * Build the data for a new Active Effect created from an Actor or Item sheet.
 *
 * The "Now" start options record only when the effect starts. The duration
 * value stays empty, so Foundry treats the effect as indefinite until the user
 * sets a duration; it then runs from the recorded start. The units preselect
 * the matching kind of duration (seconds for game time, rounds for combat).
 *
 * @param {object} options
 * @param {string} options.startType "nowGameTime", "nowCombat" or "unspecified".
 * @param {string} options.origin UUID of the owning Actor or Item.
 * @param {object|null} [options.gameTimeStart] Effect start for the current game time.
 * @param {object|null} [options.combatStart] Effect start for the current combat round.
 * @returns {object} Active Effect creation data.
 */
export function newEffectData({ startType, origin, gameTimeStart = null, combatStart = null }) {
    const effectData = {
        name: "New Effect",
        img: "icons/svg/aura.svg",
        origin,
        duration: {
            value: null,
            units: "rounds",
            expiry: null,
            expired: false
        }
    };

    if (startType === "nowGameTime") {
        effectData.start = gameTimeStart;
        effectData.duration.units = "seconds";
    } else if (startType === "nowCombat") {
        effectData.start = combatStart;
        effectData.duration.units = "rounds";
    }

    return effectData;
}
