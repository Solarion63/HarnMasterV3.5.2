# UI0 — Interface architecture audit

Baseline: published v2.0.1, `df49d52db710c910cacde3c5bdf1688ecbe2b05d`. Static source review only; no runtime screenshots, accessibility measurements or browser profiling were performed. This document is a design input, not authorization to change gameplay.

## Architecture

- `module/hm3.js` registers native V14 ActorSheetV2 classes for character, creature and container, twelve ItemSheetV2 subclasses, and HM3ActiveEffectConfig. Legacy ActorSheet and item sheet files remain in the tree; do not delete until import/reference and compatibility audit.
- `module/actor/actor-sheet-v2.js` owns context, single main Handlebars part, form persistence, tab state, filters, drag/drop, image selection, rich text, effects and item CRUD. Character/Creature default 780×640; Container 700×640. Full and limited templates selected by permission. Static PARTS mutation during render is a review candidate, not a demonstrated defect.
- `module/item/item-sheet-v2.js` owns shared context, tab state, form changes, armor locations, effects and explicit description edit/save/cancel using native ProseMirror; 560×550 default. Twelve types: skill, spell, invocation, psionic, weapongear, containergear, missilegear, armorgear, miscgear, injury, armorlocation, trait.
- `actor-skills-v2.js`, `actor-combat-v2.js`, `actor-interactions-v14.js` bind behavior via DOM selectors and dataset values. Preserve rules services, public macro API and permissions.
- Chat uses fourteen templates under `templates/chat`; `module/hm3.js` and `module/chat-actions-v14.js` coordinate action binding. Native combat action handlers must not be duplicated. Historical chat messages must remain readable and actionable where currently permitted.
- Also inventory dialogs and active effect configuration: `templates/dialog/`, `templates/effect/active-effect-config.html`. Retain native Foundry configuration styling and integration boundaries.

## Inventory and findings

| Surface | Baseline | Finding / risk |
| --- | --- | --- |
| Character | 1,283 lines, 16 inline style attributes | Single large template; eight tabs: facade, profile, skills, combat, esoteric, inventory, macro, effects |
| Creature | 961 lines, 12 inline styles | Same tabs; shared structure but distinct anatomy and stats |
| Container | 134 lines, two inline styles | facade and inventory; capacity and gear management |
| Limited views | Three separate templates | Preserve disclosure and read-only behavior; CSS hiding is not authorization |
| Item sheets | 12 types, shared controller | Repeated headers, fields and tabs; preserve description editing and ownership rules |
| Chat | 14 templates | Global .chat-card styling and action dataset contract |
| CSS | Eight loaded files, 115,448 bytes (decimal) | Generated base plus seven manually maintained V14 overrides |

CSS byte inventory: hm3.css 60264; hm3-v14.css 10087; hm3-v14-items.css 4501; hm3-v14-actor.css 13801; hm3-v14-actor-inventory.css 8373; hm3-v14-skills.css 4392; hm3-v14-esoterics.css 5423; hm3-v14-combat.css 8607. Total 115448 bytes (112.7 KiB). Inventory CSS has 146 !important occurrences, actor CSS 13, compatibility CSS 6. Actor CSS forces dark text on all window-content descendants, complicating dark themes. Global grid/flex/rollable/chat selectors may affect non-HM3 UI; actual interference not established. .grid-6col currently defines five columns; investigate intent before fixing. Multiple hard-coded colors and fixed row widths, inline styles and duplicated character/creature markup create maintenance risk. Gulp compiles SCSS to CSS; V14 overrides are separate CSS files. Sass @import migration is separate build work. Local Martel, Roboto and Harn fonts are already packaged; preserve licenses.

## Behavioral contracts

Before changing markup, map every affected selector and field to its controller. Preserve .sheet-tabs [data-tab], .sheet-body [data-tab], .item[data-item-id], form field names and value types, .item-create/edit/delete, .skill-roll, .item-improve, .item-carry/equip, .effect-control, .creature-location-template, image data-edit, editor data-edit, roll modifier keys, drag/drop, filters, and chat data-action/dataset payloads. Migrate selectors only with their handlers and tests in the same PR. Maintain tab retention, edit/save/cancel, item ownership, limited views, and GM authority. Do not change injury, combat, skill or derived-value rules in UI increments.

## Proposed architecture (UI1 approval required)

- Shared semantic CSS custom properties scoped to HM3 sheets/cards, with parchment and dark themes; local serif headings and readable sans-serif numeric/table text. No external resources.
- Theme selection client-local, inherited Foundry theme integration to be investigated; do not alter other applications. Keep legacy appearance available during phased migration where practical.
- Shared Handlebars partials for headers, stat groups, tabs, fields, section headers and list rows. Extract only proven identical contracts; preserve actor-specific content. Keep current V2 controllers and isolate new presentation helpers.
- Reduce cascade overrides incrementally; avoid wholesale !important removal. Prefer semantic classes, container-aware layouts and explicit scroll regions. Separate style source from generated outputs; use existing build verification.
- Accessibility target WCAG 2.2 AA where applicable: text contrast, visible focus, keyboard operation, labeled controls, no color-only outcomes. Actual conformance requires testing.

## UI1–UI8 gates

UI1 design specification and theme architecture; UI2 full-size mockups (both themes, character header/profile/skills/combat/inventory, narrow sizes); UI3 common tokens/components; UI4 Character; UI5 Creature/Container; UI6 Items/inventory; UI7 combat/chat/dialogs; UI8 accessibility and release regression. Inventory interactions and combat chat authorization are high risk; keep separate PRs. UI4 may present inventory layout only after UI6 contract review. Each increment requires exact-head CI, runtime acceptance, and rollback via ordinary Git revert. No version bump or stable publication in UI0.

## Runtime baseline still needed

Capture existing character/creature/container sheets (GM, owner and limited player), representative items, skills/inventory/combat/effects, rich-text editors and combat/chat cards at default and narrower window sizes. Record Foundry version, theme, viewport, screenshots, keyboard/focus behavior, scrolling and console/network diagnostics. Test two simultaneous full/limited sheets, filters, drag/drop, roll modifiers, cancel/save, permissions and existing historical chat. Use copied test world, no campaign data committed. Static review does not establish visual usability or actual accessibility. Native v2.0.0→2.0.1 update and local ignore-rule verification remain outstanding maintenance checks, not UI0 blockers.
