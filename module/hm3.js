// Import Modules
import { HarnMasterActor } from "./actor/actor.js";
import {
    HarnMasterCharacterSheetV2,
    HarnMasterCreatureSheetV2,
    HarnMasterContainerSheetV2
} from "./actor/actor-sheet-v2.js";
import { HarnMasterCombat } from "./hm3-combat.js";
import { HarnMasterItem } from "./item/item.js";
import { HM3_ITEM_SHEETS_V2 } from "./item/item-sheet-v2.js";
import { HM3ActiveEffectConfig } from "./hm3-active-effect-config.js";
import { HM3 } from "./config.js";
import { registerSystemSettings } from "./settings.js";
import * as migrations from "./migrations.js";
import * as macros from "./macros.js";
import * as combatApi from "./combat-api.js";
import { DiceHM3 } from "./dice-hm3.js";
import { MedicalService } from "./medical-service.js";
import { physicianTreatment } from "./physician-workflow-v14.js";

const { DialogV2 } = foundry.applications.api;
const { renderTemplate } = foundry.applications.handlebars;
const { DocumentSheetConfig } = foundry.applications.apps;
const { ActiveEffectConfig, ActorSheetV2, ItemSheetV2 } = foundry.applications.sheets;
const { ActiveEffect, Actor, Item } = foundry.documents;

Hooks.once("init", async function () {
    console.log(`HM3 | Initializing the HM3 Game System\n${HM3.ASCII}`);

    game.hm3 = {
        HarnMasterActor,
        HarnMasterItem,
        DiceHM3,
        config: HM3,
        macros: {
            ...macros,
            ...combatApi
        },
        medical: {
            physicianTreatment,
            stopBleeding: options => MedicalService.stopBleeding(options)
        },
        migrations
    };

    CONFIG.Combat.initiative = {
        formula: "@initiative",
        decimals: 2
    };

    CONFIG.time.roundTime = 10;
    CONFIG.time.turnTime = 0;
    CONFIG.HM3 = HM3;

    // Let Foundry v14's ActiveEffect registry own expiry processing. HM3 uses
    // deletion for expired temporary effects so stale disabled rows do not
    // accumulate, including on synthetic/unlinked-token Actors.
    CONFIG.ActiveEffect.expiryAction = "delete";

    registerSystemSettings();

    CONFIG.Actor.documentClass = HarnMasterActor;
    CONFIG.Actor.typeLabels = {
        base: "Base",
        character: "Character",
        creature: "Creature",
        container: "Container"
    };

    CONFIG.Item.documentClass = HarnMasterItem;
    CONFIG.Item.typeLabels = {
        base: "Base",
        skill: "Skill",
        spell: "Spell",
        invocation: "Invocation",
        psionic: "Psionic",
        weapongear: "Melee Weapon",
        containergear: "Container",
        missilegear: "Missile Weapon",
        armorgear: "Armor",
        miscgear: "Misc. Gear",
        injury: "Injury",
        armorlocation: "Armor Location",
        trait: "Trait"
    };

    CONFIG.Combat.documentClass = HarnMasterCombat;

    DocumentSheetConfig.unregisterSheet(Actor, "core", ActorSheetV2);
    DocumentSheetConfig.registerSheet(Actor, "hm3", HarnMasterCharacterSheetV2, {
        types: ["character"],
        makeDefault: true,
        label: "Default HarnMaster Character Sheet"
    });
    DocumentSheetConfig.registerSheet(Actor, "hm3", HarnMasterCreatureSheetV2, {
        types: ["creature"],
        makeDefault: true,
        label: "Default HarnMaster Creature Sheet"
    });
    DocumentSheetConfig.registerSheet(Actor, "hm3", HarnMasterContainerSheetV2, {
        types: ["container"],
        makeDefault: true,
        label: "Default HarnMaster Container Sheet"
    });

    DocumentSheetConfig.unregisterSheet(ActiveEffect, "core", ActiveEffectConfig);
    DocumentSheetConfig.registerSheet(ActiveEffect, "hm3", HM3ActiveEffectConfig, {
        makeDefault: true,
        label: "Default HarnMaster Active Effect Sheet"
    });

    DocumentSheetConfig.unregisterSheet(Item, "core", ItemSheetV2);
    for (const [type, SheetClass] of Object.entries(HM3_ITEM_SHEETS_V2)) {
        DocumentSheetConfig.registerSheet(Item, "hm3", SheetClass, {
            types: [type],
            makeDefault: true,
            label: `HarnMaster ${CONFIG.Item.typeLabels[type] ?? type} Item Sheet`
        });
    }

    Handlebars.registerHelper("concat", function () {
        let output = "";
        for (const argument of arguments) {
            if (typeof argument !== "object") output += argument;
        }
        return output;
    });

    Handlebars.registerHelper("toLowerCase", value => value.toLowerCase());

    Handlebars.registerHelper("select", function (selectedValue, options) {
        const rendered = options.fn(this);
        const escapedValue = String(selectedValue ?? "")
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const optionPattern = new RegExp(
            `(<option\\b[^>]*\\bvalue=(?:"${escapedValue}"|'${escapedValue}')[^>]*)(>)`,
            "i"
        );
        return new Handlebars.SafeString(
            rendered.replace(optionPattern, "$1 selected$2")
        );
    });

    Object.assign(CONFIG.fontDefinitions, {
        Lakise: {
            editor: true,
            fonts: [{ urls: ["./systems/hm3/fonts/Harn-Lakise-Normal.otf"] }]
        },
        Runic: {
            editor: true,
            fonts: [{ urls: ["./systems/hm3/fonts/Harn-Runic-Normal.otf"] }]
        },
        "Lankorian Blackhand": {
            editor: true,
            fonts: [{ urls: ["./systems/hm3/fonts/Lankorian-Blackhand.otf"] }]
        }
    });
});

function chatRenderRoots(html) {
    if (!html) return [];
    if (html instanceof HTMLElement || html instanceof DocumentFragment) return [html];
    if (Array.isArray(html)) return html.filter(root => root?.querySelectorAll);
    if (typeof html.length === "number") {
        return Array.from(html).filter(root => root?.querySelectorAll);
    }
    return html.querySelectorAll ? [html] : [];
}

function bindHm3ChatButtons(message, html) {
    const roots = chatRenderRoots(html);
    if (!roots.length) return;

    for (const root of roots) {
        if (!game.user.isGM) {
            for (const button of root.querySelectorAll(".hm3.chat-card button[data-action]")) {
                const actor = button.dataset.visibleActorId
                    ? game.actors.get(button.dataset.visibleActorId)
                    : null;
                if (!actor?.isOwner) button.style.display = "none";
            }
        }

        for (const button of root.querySelectorAll(".hm3.chat-card .card-buttons button")) {
            if (button.dataset.hm3Bound === "1") continue;

            button.addEventListener("click", event => {
                HarnMasterActor._onChatCardAction({
                    preventDefault: () => event.preventDefault(),
                    currentTarget: event.currentTarget,
                    target: event.target
                });
            });

            button.dataset.hm3Bound = "1";
        }
    }
}

Hooks.on("renderChatMessageHTML", bindHm3ChatButtons);

Hooks.once("ready", async function () {
    MedicalService.registerSocket();

    const currentMigrationVersion = String(
        game.settings.get("hm3", "systemMigrationVersion") || "0"
    );
    const targetMigrationVersion = game.system.version;
    const needsMigration = foundry.utils.isNewerVersion(
        targetMigrationVersion,
        currentMigrationVersion
    );

    if (needsMigration && game.user.isGM) {
        await migrations.migrateWorld();
    }

    Hooks.on("hotbarDrop", (bar, data, slot) => game.hm3.macros.createHM3Macro(data, slot));
    HM3.ready = true;

    if (game.settings.get("hm3", "showWelcomeDialog")) {
        const showAgain = await welcomeDialog();
        await game.settings.set("hm3", "showWelcomeDialog", showAgain);
    }

    if (!game.user.can("MACRO_SCRIPT")) {
        ui.notifications.warn(
            "You do not have permission to run JavaScript macros, so all skill and esoterics macros have been disabled."
        );
    }
});

Hooks.on("preCreateCombatant", combatant => {
    if (combatant.initiative != null) return;

    // combatant.actor resolves the token's Actor on the combatant's own scene,
    // which need not be the scene this client is viewing.
    const actor = combatant.actor;
    if (actor) {
        combatant.updateSource({ initiative: actor.system.initiative });
    }
});

Hooks.on("renderSceneConfig", async (app, html) => {
    const scene = app.document ?? app.object;
    if (app.renderTOTMScene) return;
    app.renderTOTMScene = true;

    let isTotm = scene.getFlag("hm3", "isTotm");
    if (typeof isTotm === "undefined") {
        if (!scene.compendium) await scene.setFlag("hm3", "isTotm", false);
        isTotm = false;
    }

    const root = html instanceof HTMLElement ? html : html?.[0];
    const gridInput = root?.querySelector("input[name='gridAlpha']");
    const formGroup = gridInput?.closest(".form-group");

    if (!formGroup || root.querySelector("#hm3-totm")) return;

    formGroup.insertAdjacentHTML(
        "afterend",
        `<div class="form-group">
            <label>Theatre of the Mind</label>
            <input id="hm3-totm" type="checkbox" name="hm3Totm" data-dtype="Boolean" ${isTotm ? "checked" : ""}>
            <p class="notes">Configure scene for Theatre of the Mind (for example, disable range calculations).</p>
        </div>`
    );
});

Hooks.on("closeSceneConfig", async (app, html) => {
    const scene = app.document ?? app.object;
    app.renderTOTMScene = false;

    if (scene.compendium) return;

    const root = html instanceof HTMLElement ? html : html?.[0];
    const checkbox = root?.querySelector("input[name='hm3Totm']");
    await scene.setFlag("hm3", "isTotm", Boolean(checkbox?.checked));
});

async function welcomeDialog() {
    const content = await renderTemplate("systems/hm3/templates/dialog/welcome.html", {});

    return DialogV2.prompt({
        window: { title: "Welcome!" },
        content,
        ok: {
            label: "OK",
            callback: (_event, _button, dialog) => Boolean(
                dialog.element?.querySelector('[name="showOnStartup"]')?.checked
            )
        },
        rejectClose: false
    });
}

Handlebars.registerHelper("multiply", (left, right) => left * right);
Handlebars.registerHelper("endswith", (value, suffix) => value.endsWith(suffix));
