# HarnMaster 3 for Foundry VTT

[![Latest stable release](https://img.shields.io/github/v/release/Solarion63/HarnMasterV3.5.2?label=stable%20release)](https://github.com/Solarion63/HarnMasterV3.5.2/releases)
[![Issues](https://img.shields.io/github/issues/Solarion63/HarnMasterV3.5.2)](https://github.com/Solarion63/HarnMasterV3.5.2/issues)

An **unofficial HârnMaster 3 game system** for [Foundry Virtual Tabletop](https://foundryvtt.com/). This repository is the authoritative source for this Foundry **V14** edition, developed and maintained for V14 by **Solarion63**, based on Valcorin's V13-compatible adaptation of the original system created by ToastyGM.

**Current manifest:** `2.0.2`. The checked-in `system.json` specifies **Foundry V14 minimum**, verified against **14.365**. This is the stable V14 baseline, not a declaration that every HârnMaster rule is automated or every optional third-party module has been tested.

## Install and update

Use Foundry's **Install System** dialog and the stable manifest URL:

```text
https://github.com/Solarion63/HarnMasterV3.5.2/releases/latest/download/system.json
```

The [versioned releases](https://github.com/Solarion63/HarnMasterV3.5.2/releases) contain downloadable system packages. Install or update a V14 world only after making a backup of your Foundry world data; migrations can change stored documents. Earlier Foundry V13 development is preserved on `archive/foundry-v13-master-before-v14-promotion`.

The separate [prerelease channel](https://github.com/Solarion63/HarnMasterV3.5.2/releases/download/hm3-prerelease-channel/system.json) remains available for testing. Existing RC installations should explicitly switch to the stable manifest; back up the world first.

Report issues to [this repository's issue tracker](https://github.com/Solarion63/HarnMasterV3.5.2/issues), including your Foundry version, system version, steps to reproduce, and relevant console messages.

## What the system supports

- **Actor sheets:** Character, Creature and Container types using Foundry V14 application sheets; permission-aware viewing and editing.
- **Skills and esoterics:** Skill mastery and effective mastery, spells, ritual invocations, psionic talents, religions and piety tracking.
- **Combat and injuries:** Melee and missile attacks and defenses, damage and injury rolls, combat outcomes, equipped armor coverage, creature anatomy/hit-location templates and Bestiary natural-armor presets, penalties, Active Effects, and related chat cards.
- **Rule automation:** Foundry-based Shock consequences and recovery; optional Bloodloss and related regeneration behavior; context-sensitive Physician diagnosis and wound treatment. Availability and automatic application depend on the relevant world settings, selected Actors, injury state, ownership and GM authorization.
- **Derived values:** Load, encumbrance, combat skill values, penalties and Endurance. A **Condition** skill with a positive ML affects derived Endurance; an uninitialized Condition skill does not replace the ability-based Endurance calculation.
- **Macros:** Hotbar Item macros and `game.hm3.macros` functions for supported rolls and combat operations; Foundry may require script-macro permissions.
- **Compendiums:** Four installed packs — Character, Possessions, Esoterics and System Help.

Not all HârnMaster procedures are automated. See [the development backlog](DEVELOPMENT-BACKLOG.md) for known omissions and planned behavior. This repository does not replace the commercially published HârnMaster rulebooks.

## Character creation and use

## Actors Supported

The following actors are supported:

* __Character:__ A standard humanoid character, such as a Human, Khuzdul, or Sindarin.  This can also be used for other humanoid creatures, such as Gargun.  A character has the following features:
  1. Ability Scores
  2. Public Description (characteristics others can observe about you, your behavior, and your public backstory)
  3. Basic Skills (Physical, Communication, Combat, and Craft)
  4. Esoteric Skills/Talents (Convocations, Rituals, and Psionics)
  5. Combat (Weapons, Injuries, Armor Locations)
  6. Inventory (Armor/Clothing, Misc. Gear)
  7. Biography (your personal/real characteristics, story, motivations, and attributes)

* __Creature:__ Any being not a "character" (e.g., animals, Ivashu, etc.).  A creature has the following features:
  1. Ability Scores (except no Comeliness or Morality)
  2. Basic Skills
  3. Combat (Weapons, Injuries, Armor Locations)
  4. Misc. Gear
  5. Description

* __Container:__ A token (such as a chest, a wagon, or a shop) that can contain items and can be placed separately on the canvas.

Note that when creating a character, you will be prompted whether to install standard skills and standard humanoid armor locations. New Creature Actors do **not** receive default hit locations automatically, because their anatomies differ. On an editable Creature sheet, open **Combat → Armor Locations → Template** to add missing locations from an anatomy template and optionally apply a natural armor preset. A few basic Creature combat skills are still preloaded when standard initialization is enabled. For details, see [Creature hit-location templates](docs/CREATURE-HIT-LOCATION-TEMPLATES.md).

## Supported Capabilities

The following capabilities are available where supported by the Actor, Item, settings and selected workflow:

* Automatic Dice Rolls (click on the dice icon next to the item). Holding SHIFT, ALT, or CTRL while clicking may use defaults when the particular workflow allows it; dialogs still appear when required information or explicit confirmation is needed. Script macros and hotbar item macros are supported, subject to Foundry permissions.
  * Skill check rolls
  * Spell success rolls (character only)
  * Ritual Invocation success rolls (character only)
  * Psionic Talent success rolls (character only)
  * Shock roll
  * Fumble roll
  * Stumble roll
  * General Damage roll (Non-weapon-specific)
  * Weapon Damage roll (weapon-specific)
  * Weapon Attack roll
  * Weapon Defense roll
  * Injury roll (calculates location and Injury Level)

* Automatic Calculations
  * Automatic Skill Base calculation based on Formula
  * Total Injury Levels
  * Total Gear Weight
  * Encumbrance (characters only)
  * Universal Penalty (UP)
  * Physical Penalty (PP)
  * All skill EMLs (based on ML minus UP or PP)
  * Endurance (based on Condition skill if present, otherwise calculated from abilities)
  * Move rate (characters only)
  * Spell EML and Ritual Invocation EML (accounting for spell level or invocation circle)
  * Weapon Attack ML (AML) and Defense ML (DML)

## Special Considerations

There are a few things to keep in mind as you are filling out your characters.

### Description and Biography

The Description represents readily-apparent information about your character; this information is available to anyone who observes or interacts with your character. Any information you would share with others (even if untrue) can be placed in this area, and anyone with even limited access to your character sheet can observe it.

Your Biography represents your personal characteristics and backstory; those things that are not apparent to others unless you choose to share it. This may contain personal motivations as well as personal characteristics. Your biography will only be available to those will full access to your character, not to those with only limited access.

### Deity and Piety

A character may have one or more religions, and a piety associated with each one.  If a character is initiated into a religion, they are assumed to have a base ML in the religion (presumably opening at SBx1) representing basic understanding of the rituals and requirements of the religion.

Piety is therefore assocated with the religion/deity, and is indicated as part of the ritual skill for that diety.  If you choose to not require characters to have any Ritual skill to get piety, you may simply leave the SB/ML at 0.

### Weapon Associated Skill

A skill in a type of weapon is distinct from the weapon itself.  For example, you might have skill in Dagger, but you actually have a Knife weapon.  For a Knife, you use the Dagger skill.  In the details for each weapon, you will see an input for the Associated Skill.  This should default to the same name as the weapon, but in many cases you will need to change this to refer to the actual skill used (for example, a Staff might use the "Spear" Associated Skill; or, alternatively, you may have a specific Staff skill that should be used instead).

Only combat skills may be chosen as an "Associated Skill" for a weapon.

### Armor Locations Probability Weight (Prob. Weight)

Random hit locations use **relative probability weights**, not percentage totals. Each `armorlocation` Item has independent weights for High, Mid and Low aiming zones. For the selected zone, a location's chance of being hit is its weight divided by the sum of all locations' weights in that zone; the total does **not** need to equal 100. For example, weights of 2 and 3 yield probabilities of 40% and 60% for those two locations. Ensure that each aiming zone used has at least one positive weight.

Characters initialized with default humanoid hit locations receive predefined weights. Creature hit locations can be added manually or with the **Template** action on the Creature Combat tab. Non-humanoid anatomy weights are **editable system estimates**, not official Bestiary hit-location distributions. The separately selectable natural armor presets use the published Bestiary B/E/P/F values for named species and apply **only to new locations**. Existing locations are preserved; reapplying a template never resets their values.

See [Creature hit-location templates](docs/CREATURE-HIT-LOCATION-TEMPLATES.md) for steps, available anatomies, preset values, safeguards and rules provenance.

## Optional settings and compatibility

The system exposes configurable options for Shock effects, Bloodloss, Physician automation, weapon damage, missile quantity tracking, other injury consequences and combat sounds. Options can change how and whether actions are applied. Player-to-player Physician updates use the system's native GM-authoritative socket when a GM is active.

The original project's README advertised **Dice So Nice** compatibility. This fork does not currently claim a separately verified module-version compatibility matrix: test an optional module against your exact Foundry and HM3 versions before relying on it.

## Documentation and development

- [Build CSS and developer setup](BUILDING.md)
- [Creature hit-location templates — user guide and rules provenance](docs/CREATURE-HIT-LOCATION-TEMPLATES.md)
- [Compendium source and build verification](docs/COMPENDIUM-BUILD-WORKFLOW.md)
- [Release-candidate artifact retention and cleanup](docs/ACTIONS-ARTIFACT-RETENTION.md)
- [Changelog](CHANGELOG.md) and [V14 migration history](FOUNDRY-V14-MIGRATION.md)
- [Development backlog](DEVELOPMENT-BACKLOG.md) and [development checkpoint](docs/DEVELOPMENT-STATUS.md)

The old manual Bash packaging script has been retired from this README. The repository now uses modern Gulp/Dart Sass tooling for CSS, committed LevelDB compendiums, and GitHub Actions packaging. The RC publishing process verifies the accepted source SHA, package workflow run ID and artifact SHA-256 digest.

The [local historical screenshot walkthrough](docs/WALKTHROUGH.md) uses repository-local images. Current documentation and support for this edition are maintained exclusively in this repository. Historical screenshots are not a current V14 interface reference.

## Project history and credits

This project is an independently maintained derivative of the original HârnMaster 3 game system (`hm3`) for Foundry Virtual Tabletop.

- **ToastyGM** — Sole creator and original developer of the HârnMaster 3 Foundry system.
- **Valcorin** — Later developed a Foundry V13-compatible adaptation of ToastyGM's system and shared it in ToastyGM's Discord community in response to requests for V13 compatibility.
- **Solarion63** — Lead developer and maintainer of this distribution, based on Valcorin's V13 adaptation, responsible for the V14 migration and subsequent rules automation enhancements, creature anatomy templates, interface modernization, testing, release engineering and repository maintenance.

The manifest lists Solarion63 first as the maintainer of this distribution, followed by Toasty (ToastyGM) and Valcorin. Other contributions remain credited in the Git history and preserved notices; no original authorship is reassigned. This distribution pursues an independent roadmap focused on rules fidelity, usability, automation and long-term maintainability.

## Intellectual property and licenses

This is an unofficial **HârnFanon** work derived from material created by **N. Robin Crossby**. It is not affiliated with or endorsed by the creators or publishers of Hârn or HârnMaster. Hârn, HârnMaster and HârnWorld are associated with N. Robin Crossby and Columbia Games; obtain the official games and rules from [Columbia Games](https://columbiagames.com/harn/).

Source code is distributed under [GPL-3.0](LICENSE) except as separately indicated. Icons, fonts and other third-party assets have their own attributions and licenses; see [Third-Party Notices](THIRD_PARTY_NOTICES.md) for the **preserved original artist credit list**, font notices, and licensing qualifications. Do not infer that the GPL relicenses third-party assets.
