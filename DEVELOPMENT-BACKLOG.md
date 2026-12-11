# HarnMaster 3 Development Backlog

This backlog tracks outstanding work against the published Foundry V14 v2.0.2 baseline and the v2.1.0 design phase. Reconciled on 2026-12-03 against selected `master` source files, the manifest, changelog and merged pull requests. A source review is not a fresh Foundry runtime acceptance test. Deferred items are not release commitments.

## Active development — v2.1.0 UI modernization

- UI0 architecture audit (PR #43) and UI1 visual design specification (PR #44): merged documentation, not runtime implementation.
- UI2 mockups and maintainer approval, then incremental implementation and regression testing: pending. See [architecture audit](docs/UI-MODERNIZATION-AUDIT.md) and [design specification](docs/UI-MODERNIZATION-DESIGN.md).
- Preserve sheet behaviors, permissions and legacy world compatibility; test both proposed themes before release.

## Public distribution readiness

**Status:** Planned; independent of gameplay changes.

- README project lineage and credits: addressed by this documentation reconciliation.
- [Licensing and intellectual property audit (2026-12-03)](docs/LICENSING-AUDIT-2026-12-03.md): initial targeted review complete; rights clearance and remediation pending. Prioritize Esoterics descriptions, deity art, decorative font license discrepancies, asset registry, and release/historical package verification. Obtain publisher clarification before expanded promotion.
- [Asset provenance registry](docs/ASSET-PROVENANCE.md): initial file-level inventory complete; source matching and rights clearance remain pending.
- Document backups, migration/rollback and distribution-switch behavior; test the shared `hm3` system ID and update manifest routing without risking production worlds.
- Prepare current screenshots, support/reporting guidance, and review official Foundry package listing requirements before applying.
- Developer outreach and community announcements remain maintainer decisions.

## Medical Automation

### Bloodloss Death Chat Notification

**Status:** Open — `module/bloodloss-service.js` (fatal processing around lines 356–361) sets Dead and displays a notification; the reviewed path does not create a GM-whisper chat message.

When an Actor dies from Bloodloss, create a GM-only chat notification in addition to the existing console logging.

Planned scope:

- Trigger the notification only when the Bloodloss workflow determines that the Actor has died.
- Identify the affected Actor clearly in the message.
- Restrict visibility to GMs so player-facing information does not change unintentionally.
- Keep the existing console logging for diagnostic value.
- Avoid duplicate death notifications if the same Bloodloss state is processed more than once.

### Physician Treatment Range Enforcement

**Status:** Open — no range enforcement identified in the reviewed `module/physician-workflow-v14.js` and `module/medical-service.js` paths. Verify both local and GM-authoritative paths when implementing.

Require the healer to be within one hex of the targeted patient when using the automated Physician treatment workflow.

Planned scope:

- Apply the range requirement when a patient is targeted for treatment.
- Measure token-to-token distance using Foundry v14-supported grid measurement APIs.
- Permit treatment only when the healer and patient are within one hex of each other.
- Provide a clear user-facing warning when the patient is out of range.
- Preserve the existing no-target Physician skill-roll behavior; ordinary Physician rolls without a treatment target should continue to work normally.
- Preserve the existing ownership/socket authority model for treatment updates.

### Physician Rules Gaps

**Status:** Deferred rules-completion work

Normal Physician treatment is implemented (`module/physician-workflow-v14.js`, `module/medical-service.js`, `module/medical-rules.js`). The workflow reports an amputation wound for manual creation and still calculates the delayed-treatment modifier locally (around line 487). Other gaps below require targeted rules and code verification before implementation; they are not marked complete.

The following rules remain to be automated or completed:

- apply the Creature treatment penalty of -10 unless the healer has Veterinary Medicine;
- enforce the self-treatment restrictions for Grievous injuries and Shock;
- create the appropriate post-amputation wound automatically where required;
- complete the NT-column behavior where applicable;
- add the recurring wound Healing Roll workflow and later Infection/impairment handling;
- remove the remaining duplicate/hard-coded late-treatment `-5 per day` logic by centralizing that rule;
- review cross-owner treatment wording so requested/authoritative treatment messages are consistently presented.

## Combat Improvements

### Unified Counterstrike Result Presentation

**Status:** Open — `module/combat-counterstrike-v14.js` creates two cards and returns both (around lines 260–306).

Improve Counterstrike result presentation without changing HârnMaster combat resolution rules.

Current historical behavior, preserved from the pre-v14 system, creates separate Attack Result and Counterstrike Result cards and leaves the defender column blank on each card. A post-release improvement should present the exchange more clearly as one opposed combat result.

Planned scope:

- Display both the original attacker and counterstriker on the same result card.
- Show each combatant's weapon.
- Show the effective AML/EML used for each roll.
- Show both d100 rolls.
- Show each roll's Critical/Marginal Success/Failure classification.
- Clearly show the resulting combat-table outcome and any impact rolls.
- Preserve the existing melee combat table, counterstrike modifiers, stumble/fumble consequences, DTA behavior, weapon-break behavior, and injury workflow.
- Treat this as a presentation improvement rather than a rules change.

### Unequip Dropped Weapon After Failed Fumble Roll

**Status:** Open — `module/combat-consequences-v14.js` calls `macros.fumbleRoll(false, actor)` without originating Item identity; the macro likewise accepts no Item argument.

When a Fumble Roll indicates that the weapon or other item used in the attack or defense has been fumbled and dropped, automatically mark that item as unequipped.

Planned scope:

- Carry the originating attack/defense item identity into the Fumble Roll workflow.
- Determine from the HârnMaster fumble result whether the item was actually dropped before mutating equipment state.
- When the result indicates a dropped item, set that Item's equipped state to false.
- Apply this consistently whether the fumble originated from an attack, block, counterstrike, or other weapon-using combat path where the rules call for the item to be dropped.
- Preserve ownership/socket authority requirements for Actor/Item updates.
- Do not unequip the item for fumble results that do not actually cause it to be dropped.

## Correctness Defects

These items come from a source review of `master` on 2026-12-04 and from runtime testing of PR #49. Items marked **Verify** depend on Foundry V14 behavior that must be confirmed in a test world before changing code. Four defects from the review, plus two V14 Active Effect issues found while testing them, were fixed in PR #49, and the two **Verify** items for limited sheets and custom macros were confirmed and fixed in PR #52. Non-owner encumbrance was fixed in PR #54, cross-scene token lookups in PR #57, and the "Now" effect start duration in PR #59 (see Completed work).

### HM3 Active Effect Configuration Sheet Is Ignored in V14

**Status:** Open — `module/hm3-active-effect-config.js`; `templates/effect/active-effect-config.html`. Found during PR #49 runtime testing.

`HM3ActiveEffectConfig` overrides `defaultOptions` and `getData()`, which belong to the pre-V13 Application API. V14's `ActiveEffectConfig` is an ApplicationV2 sheet and never calls them, so the HM3 template and its key dropdown (`HM3.activeEffectKey`: "Weapon Attack ML", "Skill EML" and so on) are not shown. Users see the core sheet with a free-text Attribute Key field and must type keys such as `system.eph.itemAMLMod` from memory. The HM3 template also still reads the removed `change.mode` field.

Planned scope:

- Reimplement the sheet with ApplicationV2 `PARTS` / `_prepareContext()`, or customize only the core sheet's key field, so users can pick HM3 keys by label.
- Use V14 string change types instead of `mode` in any HM3 template.
- Document the `<item name>:<value>` format for Skill EML, Weapon Attack ML and Weapon Defense ML on the sheet. Missile weapon items are named after the missile with the skill in parentheses, for example `Arrow (Longbow)`.
- Coordinate with UI2 implementation.

## Performance and Efficiency

These items come from the same 2026-12-04 source review. Measure before and after each change in a representative world; none of them may change rules results.

### Consolidate World-Time Actor Scanning

**Status:** Open — `module/bloodloss-service.js` (around line 92), `module/shock-out-of-combat-v14.js` (around line 27) and `module/blood-regeneration-reminder-v14.js` (around line 15).

Each service handles every world-time change by checking every world Actor and calling `token.actor` on every token in every scene. For unlinked tokens this builds a synthetic Actor and runs full data preparation. It happens three times per change, and with `roundTime = 10` that is every combat round.

Planned scope:

- Use one world-time handler that runs on the active GM only and calls the three services in order.
- Check a small candidate set: world Actors plus tokens whose stored overrides contain bleeding effects, Bloodloss injuries or Shock flags, so most tokens are skipped without building a synthetic Actor.
- Optionally keep a set of affected Actor UUIDs up to date from the Item and Active Effect create/delete hooks.
- Keep processing calls in sequence so overlapping time advances are still handled safely.

### Reduce Actor Data-Preparation Passes

**Status:** Open — `module/actor/actor.js` `prepareBaseData()` / `prepareDerivedData()` and helpers; `module/utility.js` `calcSkillBase()` and `getImagePath()`.

Data preparation runs on every Actor update on every client, and it loops over the Actor's items about 12 times. Other costs:

- `applySkillTypeActiveEffect()` runs once per skill, and each call goes through every effect and change and copies them.
- `_calcGearWeightTotals()` finds each item's container with `items.find()` inside a loop.
- `calcTotalGearWeight()` repeats the same weight walk.
- `_applySkillActiveEffects()` copies the whole item collection to an array for each change.
- `calcSkillBase()` re-reads the formula text on every preparation.
- `getImagePath()` runs the same regular expression once per icon key.

Planned scope:

- Sort items by type once per preparation and build a name-to-item map.
- Build the relevant Active Effect changes once per preparation, grouped by skill type and by named item.
- Use `items.get()` for container lookups and merge the two gear-weight passes.
- Cache the parsed skill-base formula until the formula text changes.
- In `getImagePath()`, try a direct map lookup first and run the regular expression once.
- Compare derived values before and after the change on representative character and creature Actors.

### Load Only Required Compendium Entries on Actor Creation

**Status:** Open — `module/actor/actor.js` `addItemsFromPack()` (around line 145).

Creating a character or creature loads every document in `hm3.character` with `pack.getDocuments()`, then filters it with an `async` loop and an unnecessary promise chain.

Planned scope:

- Read the compendium index, find the IDs of the needed names, and fetch only those documents.
- Replace the promise chain with a plain loop.
- Keep the configured skill order and the `createdTime` initialization.

### Consolidate Chat-Card Action Binding

**Status:** Open — seven `renderChatMessageHTML` hooks in `module/hm3.js`, `module/chat-actions-v14.js`, `module/combat-defense-v14.js`, `module/combat-counterstrike-v14.js`, `module/combat-dta-v14.js`, `module/combat-consequences-v14.js` and `module/weapon-break-v14.js`.

Every rendered message is scanned by seven hooks, each with its own copy of `rootsFromRender`. Loading the chat log on login multiplies this by hundreds of messages. Binding depends on script load order and on `hm3Bound` markers. Weapon-break resolution starts when a message is drawn on screen.

Planned scope:

- Use one click listener on the chat log with a table that maps each `data-action` to its handler. Include popped-out chat.
- Keep the per-message visibility pass (hiding buttons the user cannot use) as the only render-time work.
- Remove the `hm3Bound` markers and the transitional `chat-actions-v14.js` module.
- Start weapon-break resolution from `createChatMessage` on the authoritative client instead of on render.

### Actor Sheet Render and Save Cost

**Status:** Open — `module/actor/actor-sheet-v2.js`.

- `actorDocument.toObject(false)` copies the whole Actor and its items on every redraw.
- Each field change saves the entire form, and closing the sheet saves it again.
- Each rich-text editor saves on both `save` and `change`, so one edit sends two updates.
- The sheet is a single part, so any change redraws everything.
- `#prepareEffects()` fetches each effect's source name one after another.

Planned scope:

- Remove the `actor` context copy if templates only need `adata` / `actorDocument`.
- Use the built-in ApplicationV2 `submitOnChange` form handling so only changed fields are sent, and save only once per rich-text edit.
- Split the sheet into one part per tab and redraw only the affected part. Coordinate this with UI2 implementation.
- Fetch effect source names together with `Promise.all`.

### Migration Trigger and Batching

**Status:** Open — `module/hm3.js` `ready` hook (around line 209); `module/migrations.js` `migrateWorld()`.

A full migration of every Actor, Item, unlinked token and world compendium runs on every system version increase, even when no data change is needed. When it runs, it updates one document at a time.

Planned scope:

- Add a separate migration-schema version that changes only when migration rules change.
- Group updates (for example `Actor.updateDocuments` / `Item.updateDocuments`, and embedded updates per parent).
- Keep the current behavior of recording failures and not advancing the version.

## Code Quality and Cleanup

### Shared Active-GM Authority Helper

**Status:** Open — the same "is this the active GM?" function is written separately in `bloodloss-service.js`, `medical-service.js`, `shock-turn-v14.js`, `shock-out-of-combat-v14.js` and `blood-regeneration-reminder-v14.js`.

Planned scope:

- Replace the copies with one shared helper based on `game.users.activeGM?.isSelf`, keeping the owner fallback used by `authoritativeEffectHookClient()`.

### Chat Content Safety and Combat Card Data

**Status:** Open — `module/blood-regeneration-reminder-v14.js` (around line 55) inserts `actor.name` directly into HTML. Defense and counterstrike buttons carry combat values (`effAml`, `impactMod` and others) as editable markup attributes.

Planned scope:

- Move the regeneration reminder to a Handlebars template, as the other reminder cards already do, or escape interpolated values.
- Store combat-card values in message flags and read them from there instead of from button attributes.

### Remove Unused Code

**Status:** Open — no imports or manifest references were found for these files.

Planned scope:

- Remove `module/actor/character-sheet.js`, `creature-sheet.js`, `container-sheet.js`, `base-actor-sheet.js` (imported only by those three), `module/item/item-sheet.js`, `module/hm3-active-effect.js` and `lib/some-lib/`.
- Remove the old `Dialog.prompt` `HarnMasterActor.createDialog()` in `actor.js` (replaced by `actor-create-dialog-v14.js`) and the commented-out `applyWeaponActiveEffect()`.
- Remove the obsolete `squeeze` / `tear` totals in `_generateArmorLocationMap()`. These fields were removed by migration, so the totals are `NaN` and unused.
- Decide whether `_calcGearWeightTotals()` should save its container reset to `on-person` once, rather than changing item data during preparation.
- Move the default description and biography HTML in `HarnMasterActor._preCreate()` to template files or language strings.

### Stylesheet Packaging

**Status:** Deferred — coordinate with the Sass `@use` migration and UI modernization.

The manifest loads eight stylesheets, and the release ships `css/hm3.css.map`.

Planned scope:

- Combine stylesheets in the gulp build where load order allows.
- Exclude the source map from release packages.

### Regression Tests for Review Findings

**Status:** Partly done — PR #49 added `scripts/test-utility-rules.mjs`, covering `getAssocSkill()`, sunsign matching in `calcSkillBase()` and `aeChanges()` labels for all V14 change types. It runs in CI as the "Run utility rules regression tests" step of `.github/workflows/validate.yml`. PR #54 added `scripts/test-gear-weight.mjs` for carried gear weight, run as the "Run gear weight regression tests" step. PR #57 added `scripts/test-token-lookup.mjs` for scene-independent token lookups and weapon-break resolution, run as the "Run token lookup regression tests" step. PR #59 added `scripts/test-effect-start.mjs` for new-effect start data, run as the "Run effect start regression tests" step.

Planned scope:

- Add tests for `calcSkillBase()` formula validation, `getImagePath()`, and Active Effect change filtering in `actor.js` (named-skill and named-weapon effects).

## Build and Repository Maintenance

### Migrate Sass `@import` to `@use` / `@forward`

**Status:** Deferred build-maintenance work

The CSS toolchain has been modernized to Gulp 5, Dart Sass, `gulp-sass` 6, and `gulp-autoprefixer` 10. The current `scss/hm3.scss` still uses the legacy `@import` graph. Coordinate this work with UI modernization; do not combine gameplay changes with Sass migration.

Planned scope:

- migrate the SCSS module graph to `@use` / `@forward` without changing rendered Foundry styling;
- preserve current variable, mixin, and selector behavior;
- keep compiled `css/hm3.css` deterministic and committed;
- use the existing `Validate Build Toolchain` workflow to require a clean reproducible build;
- treat stylesheet-source restructuring separately from gameplay/runtime changes.

## Architecture

### Formal Foundry DataModel Classes

**Status:** Deferred

Introduce formal Foundry DataModel classes only after the v14 user-interface and legacy document compatibility work is stable. This remains intentionally separate from the current migration to reduce regression risk.

## Supernatural Conflict and Rules Automation

### Mental Conflict and Shadow Conflict

**Status:** Deferred rules-completion feature; source-rules and code audit required before implementation.

**Rule references:** HârnMaster Rules v3.5.2, Mental Conflict (page 59 / Skills); HârnLore Bestiary, Morvrin 3–6 (Encounters with the Shadow; Amorvrin; Gulmorvrin; Dalkeshi Gulmora); HârnMaster Religion (Morvrin Field Strength, Bukrai Blades). Reconcile edition and terminology differences before coding.

**Gap assessment:** Restored from the unmerged PR #25 proposal, which is absent from the stable backlog. An earlier uploaded HM3 ZIP defined Mental Conflict as a Communication skill (AUR/WIL/WIL), but lacked a full opposed conflict workflow and Shadow Conflict implementation. Confirm the live branch's exact current state during implementation planning; this entry is not evidence of implemented rules.

**Architecture:** Build a shared opposed Mental Conflict resolution service with separate, extensible rules for ordinary Mental Conflict and Shadow Conflict. Reuse the existing skill-roll, opposed-result, fatigue/Universal Penalty, Shock, effect, permission/socket, and chat architecture. Distinguish physical bodies, native spirits, and possessing entities without automatically changing Foundry actor ownership.

**Mental Conflict — planned scope:**
- [ ] Audit page-59/Skills rules, EML adjustments, opposed rolls, results matrix, draws, continuation, and termination.
- [ ] Implement participant selection, opposed d100 outcome comparison (critical/marginal success/failure), clear results presentation, and GM-only disclosures when appropriate.
- [ ] Apply rule-accurate Fatigue, Universal Penalty and Mental Shock, including WIL/EGO interactions where applicable, without conflating physical and Mental Shock.
- [ ] Support possession, spirit dissolution, and artifact-control resolutions; require GM confirmation before irreversible transformations.
- [ ] Write deterministic unit tests and Foundry v14 runtime acceptance scenarios for roll combinations, modifiers, ties, repeat rounds, permission authority, and cancellation.

**Shadow Conflict — specialized rules:**
- [ ] Add Shadow Strength/SHA and Shadow Conflict data with safe actor migration and existing-save compatibility. Preserve AUR and SHA as distinct concepts.
- [ ] Derive Shadow Conflict ML as Shadow Strength × 10, with effective cap 95, including applicable Shadow-enhancing artifact effects.
- [ ] **Gulmorvrin:** AUR is replaced by SHA; INT and WIL are zero; Shadow Conflict replaces Mental Conflict; initiating Shadow Conflict requires physical touch (no projected Shadow beyond the body).
- [ ] **Amorvrin:** retain Mental Conflict at two-thirds former value alongside Shadow Conflict; ordinary Mental Conflict does *not* trigger an Encounter with the Shadow. Projected Shadow range derives from Shadow Strength; contact with the field initiates Shadow Conflict.
- [ ] **Encounter outcomes:** mortal wins => immunity/protection inside the Shadow for WIL minutes; draw => new conflict, with no Shadow Fatigue; Shadow wins => possession and choice between Amorvrus and Gulmorvrus, with possible Divine Intervention.
- [ ] Shadow does not accrue Fatigue; do not incorrectly exempt ordinary living targets.
- [ ] Integrate physical touch/scene-distance eligibility and projected Shadow areas with GM manual fallback when scene automation is inappropriate.
- [ ] Support Bukrai Blades and other Shadow-producing artifacts that modify strength, radius, and conflict capability; reconcile Bestiary Shadow Strength with Religion Morvrin Field Strength terminology.
- [ ] Guard transformation, voluntary Shadow acceptance, and other permanent consequences behind explicit GM decisions; cancellations must not mutate world state.
- [ ] Test Gulmorvrin, Amorvrin, Dalkeshi Gulmora, living victims, artifact-augmented strengths, draws, immunity to fatigue, contact/range, transformation, and divine-intervention handoff.

**Scope and sequencing:** Complete source audit and design first, then implement ordinary Mental Conflict engine, then Shadow Conflict specialization. Full undead lifecycle (resting places, reincarnation, Bukrai Point upkeep, sacrifices, injury exceptions) is a future feature unless a specific conflict outcome requires it. Document design, schemas, migration, rule interpretations, acceptance tests, and V14 validation before merging implementation.

## Completed work (historical and stable baseline)

The following items are recorded as completed based on historical acceptance and merged PR evidence; this audit does not rerun their runtime tests:

- **Shock consequence automation** — PR #22; optional automation, recovery and reminders are represented in the active V14 manifest.
- **Generic injury dialog repair** — PR #23.
- **Creature anatomy and natural armor templates** — PRs #39–40; documented and accepted in the stable baseline.
- **Stable V14 release and distribution** — PR #41; v2.0.0 published.
- **Maintainer attribution and release maintenance** — PR #42; v2.0.1 published and runtime accepted; historical attribution clarified in README without changing manifest ordering.
- **Correctness fixes release** — PR #61; v2.0.2 published on 2026-12-11 from `c90cce53c06d1ada697ad50c9155a2504c379f78` (packaging run 48826703859), bundling PRs #49, #52, #54, #57 and #59. Runtime accepted on PR head `ce4f9e6`, installed over 2.0.0-rc.3 in a copy of the maintainer's campaign world; the released package's files match the tested build.
- **Compendium rebuild validation and RC artifact retention** — PRs #31 and #33; configuration implemented; actual eligible artifact deletion remains a separate verification task. PR #56 removed the cleanup workflow's PR-close (`pull_request_target`) trigger, which GitHub blocks by default in public repositories from 2026-12-02 and which had made every PR-close run end in `startup_failure`. The weekly schedule and manual dispatch are unchanged; see `docs/ACTIONS-ARTIFACT-RETENTION.md`.
- **Historical walkthrough and README refresh** — merged documentation work; current UI screenshots remain a future distribution-readiness task.

- **Condition Skill with ML 0 Collapses Endurance and Physical Abilities** — fixed in PR #14; ML 0 Condition no longer replaces valid ability-derived Endurance.
- **Initialize Newly Added Skills to Opening Mastery Level** — implemented in PR #15 with generic normal-OML initialization and preservation of established ML values.
- **CSS build-toolchain modernization / Dependabot dependency cleanup** — completed in PR #16 with a modern Node 22-compatible toolchain, regenerated lockfile, reproducible build validation, and zero high-severity npm audit findings at merge time.
- **Blood Regeneration** — implemented in PR #18 using the system-owned Bloodloss Injury and Bloodloss service. Bloodloss now uses H6, regeneration tests `6 × Endurance` once per five days, MS/CS reduce Bloodloss by 1/2 BP, failed rolls have no effect, resolved Bloodloss Injuries are removed at 0 BP, and owners/GMs receive a one-time private reminder when a new regeneration roll becomes available.
- **Legacy ActorDelta migration operators** — fixed in PR #20; pre-v14 `-=field` / `==field` operator keys in unlinked Token ActorDeltas are normalized before base Actor updates, preventing Foundry v14 migration warnings while preserving token-specific overrides.
- **Code review correctness fixes and V14 Active Effect compatibility** — fixed in PR #49 and runtime accepted on commit `3bd9b9f` in a Foundry V14 test world (2026-12-04):
  - named-weapon Weapon Attack ML / Weapon Defense ML effects now apply (a `for...in` loop over an iterator had discarded them);
  - `getAssocSkill()` reads V14 Item names instead of the removed `.data` wrapper;
  - `HarnMasterItem._preCreate()` uses the Item's own type and name, so new invocations get a default deity and default icons resolve, and it awaits `super._preCreate()`;
  - dual sunsigns such as "Ulandus / Aralius" match both signs;
  - HM3 effect paths call `ActiveEffect.applyChange` instead of the deprecated `ActiveEffect#apply` (removed in V16);
  - the Effects tab labels V14 string change types instead of showing "custom".
  - The review's concern that change priority would become `NaN` without `mode` did not reproduce: V14 fills in `priority` (20 for Add) on new changes. `module/damage-v14.js` `rollData.data.items` was confirmed valid.
- **Limited-permission sheets and in-memory custom macros** — fixed in PR #52 and runtime accepted on commit `e2b80a5` in Foundry 14.363 (2026-12-04):
  - character, creature and container sheets choose their limited template in `_configureRenderParts()` on every render, using a per-class `LIMITED_TEMPLATE`, instead of changing the shared static `PARTS` in `_renderHTML()`. V14 copies `PARTS` before `_renderHTML()` runs, so the old code applied each change one render late and could show a Limited player the full sheet;
  - Actor and Item `runCustomMacro()` build the Macro in memory with `new CONFIG.Macro.documentClass(data)`. V14's `Macro.create()` ignores `{temporary: true}`, so each custom-macro roll had saved a world Macro and failed for players without the "Modify Script Macros and Execute Script Region Behaviors" permission. The Actor error message's property path was also fixed;
  - tested with Limited, Observer and Owner permissions on characters, creatures and containers; Actor and Item Macro tabs as GM and as a player without script-macro permission; and a Macro tab that throws at runtime, which shows HM3's error notification while the roll still posts.
  - Worlds that used custom Macro-tab rolls on V14 before this fix may contain leftover Macros named `<Name> skill macro` or `<Name> character macro`; GMs can delete them from the Macros sidebar.
  - Hotbar drags create one HM3 Macro per user, because a player cannot see the GM's private Macro and so cannot reuse it. This is expected behavior, not a defect.
- **Encumbrance on non-owner clients** — fixed in PR #54 and runtime accepted on commit `9a1be27` in Foundry 14.363 (2026-12-04):
  - `calcTotalGearWeight()` returned early for users who did not own the Actor, after `prepareBaseData()` had reset total weight to 0. Observers saw zero weight and encumbrance, a lower physical penalty and higher skill levels than the owner and GM, and container actors showed an empty capacity bar;
  - the total is now calculated on every client by the pure helper `calcCarriedGearWeight()` in `module/actor/actor-derived-rules.js`, with unchanged rules, and covered by `scripts/test-gear-weight.mjs` in CI;
  - tested with GM, owner and Observer clients for a character with carried gear and a container, including toggling the container's carried flag, and for a container actor's capacity bar.
- **Cross-scene token lookups in combat actions** — fixed in PR #57 and runtime accepted on commit `4ee1146` in Foundry 14.363 (2026-12-04):
  - chat-card buttons looked tokens up with `canvas.tokens.get()`, which only searches the viewed scene. The new `module/token-lookup.js` returns the canvas token when it is on the viewed scene and otherwise the TokenDocument from the chat message's scene, the combat's scene or any scene. Dodge, Block, Ignore, Counterstrike, injury, fumble, stumble, shock, weapon break, the macro-API resume functions and speaker actor lookups now work from any scene. Card templates are unchanged, so existing chat cards still work;
  - initiative uses `combatant.actor`, which V14 resolves on the combatant's own scene, and the legacy `injury` action checks its token before use;
  - DTA and starting new attacks still need the tokens on the viewed scene, because they measure range on the canvas; DTA now tells the user which scene to view;
  - runtime testing found that weapon-break checks were resolved by the Block result's author, so a player blocking a GM's attack failed with "lacks permission to update Item" when the attacker's weapon broke, even on a single scene. The check now resolves on the active GM's client, falls back to the author with an ownership check when no GM is logged in, and skips Block results older than five minutes when the chat log re-renders. The no-GM fallback was not runtime tested, as combat without a GM is out of scope.
- **"Now" Active Effect starts no longer create a 1-unit duration** — fixed in PR #59 and runtime accepted on commit `b5b1ffc` in Foundry 14.363 (2026-12-04):
  - "Now (Game Time)" and "Now (Current Combat Round)" had given new effects a 1-second or 1-round placeholder duration, and HM3's delete-on-expiry setting removed them as soon as time or the combat advanced;
  - as decided by the maintainer, both options now record only the start and leave the duration empty, with seconds or rounds preselected. Foundry treats the effect as indefinite until a duration is set, which then counts from the recorded start;
  - the creation data is built by `newEffectData()` in `module/effect-rules.js` and covered by `scripts/test-effect-start.mjs` in CI;
  - tested with game-time and combat starts, with and without a later duration, and with "Unspecified".
- **GitHub Actions runtime versions** — PR #32 moved every workflow to `actions/checkout` v7, `actions/setup-node` v7, `actions/upload-artifact` v7 and `actions/github-script` v9, which run on Node 24. This removes GitHub's Node 20 deprecation warning. Read-only default and least-privilege workflow permissions are unchanged, and the project Node version (22) is separate from the action runtime. The RC artifact cleanup workflow, the only one not exercised by #32's checks, was verified by a manual dry run on 2026-12-04 (14 artifacts examined, none eligible, none deleted). Dependabot continues to propose future action majors.

## Remaining release engineering

- Verify actual deletion of eligible superseded RC artifacts (dry-run evidence is not deletion evidence).
- Stable publication automation remains planned; retain manual accepted-SHA/package verification until replacement is tested.

## Security and CI: Historical build-tool dependency advisory

**Status:** Resolved for v2.0.1: the v2.0.0 audit reported zero vulnerabilities; the temporary exception is retired.

The former development-only `braces` advisory exception is historical. Build CI now rejects all high/critical findings and invalid audit reports. No build dependency is bundled into the runtime. Reassess new findings rather than weakening the audit.
