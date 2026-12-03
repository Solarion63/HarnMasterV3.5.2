# HarnMaster 3 Development Backlog

This backlog tracks outstanding work against the published Foundry V14 v2.0.1 baseline and the v2.1.0 design phase. Reconciled on 2026-12-03 against selected `master` source files, the manifest, changelog and merged pull requests. A source review is not a fresh Foundry runtime acceptance test. Deferred items are not release commitments.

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

### GitHub Actions Runtime Versions

**Status:** Deferred repository maintenance

The reviewed `.github/workflows/build.yml` and `validate.yml` still pin checkout/setup-node v4 and use project Node 22. Review supported action majors and runner compatibility before upgrading; the project Node version is distinct from the action runtime.

Planned scope:

- adopt supported major versions of GitHub-maintained actions as they become available;
- keep repository workflows on a supported Node version;
- preserve the current read-only default workflow permissions and explicit least-privilege permissions;
- verify release packaging and validation workflows after any action-version changes.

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
- **Compendium rebuild validation and RC artifact retention** — PRs #31 and #33; configuration implemented; actual eligible artifact deletion remains a separate verification task.
- **Historical walkthrough and README refresh** — merged documentation work; current UI screenshots remain a future distribution-readiness task.

- **Condition Skill with ML 0 Collapses Endurance and Physical Abilities** — fixed in PR #14; ML 0 Condition no longer replaces valid ability-derived Endurance.
- **Initialize Newly Added Skills to Opening Mastery Level** — implemented in PR #15 with generic normal-OML initialization and preservation of established ML values.
- **CSS build-toolchain modernization / Dependabot dependency cleanup** — completed in PR #16 with a modern Node 22-compatible toolchain, regenerated lockfile, reproducible build validation, and zero high-severity npm audit findings at merge time.
- **Blood Regeneration** — implemented in PR #18 using the system-owned Bloodloss Injury and Bloodloss service. Bloodloss now uses H6, regeneration tests `6 × Endurance` once per five days, MS/CS reduce Bloodloss by 1/2 BP, failed rolls have no effect, resolved Bloodloss Injuries are removed at 0 BP, and owners/GMs receive a one-time private reminder when a new regeneration roll becomes available.
- **Legacy ActorDelta migration operators** — fixed in PR #20; pre-v14 `-=field` / `==field` operator keys in unlinked Token ActorDeltas are normalized before base Actor updates, preventing Foundry v14 migration warnings while preserving token-specific overrides.

## Remaining release engineering

- Verify actual deletion of eligible superseded RC artifacts (dry-run evidence is not deletion evidence).
- Stable publication automation remains planned; retain manual accepted-SHA/package verification until replacement is tested.

## Security and CI: Historical build-tool dependency advisory

**Status:** Resolved for v2.0.1: the v2.0.0 audit reported zero vulnerabilities; the temporary exception is retired.

The former development-only `braces` advisory exception is historical. Build CI now rejects all high/critical findings and invalid audit reports. No build dependency is bundled into the runtime. Reassess new findings rather than weakening the audit.
