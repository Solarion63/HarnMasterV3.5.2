# UI1 — Visual design specification

Status: proposed for maintainer approval. Baseline v2.0.1; see [UI0 audit](UI-MODERNIZATION-AUDIT.md). Documentation only; no production changes or version bump.

## Design intent

A medieval character folio with modern gaming efficiency. Restrained ornament, readable tables, dense but comfortable workflows. Preserve all rules, permissions, data fields, macros, native editors and existing action contracts. Visual redesign is not a rules redesign.

## Themes and tokens

Use client-local selection: Parchment (proposed default for modernized sheets), Dark Medieval, and Legacy during incremental rollout. Investigate native Foundry theme inheritance in UI3; do not change the global Foundry theme. Scope tokens to HM3-owned applications and chat roots. Theme changes must not mutate actor data, lose edits or disclose limited-view information.

| Semantic token (--hm3-*) | Parchment | Dark Medieval |
| --- | --- | --- |
| surface | #EFE5D0 | #222522 |
| panel | #E3D4B8 | #30352E |
| text | #39271D | #E8DFCA |
| text-muted | #594531 | #BBB9A9 |
| accent | #765927 | #DFC18A |
| border | #806A4C | #8D927D |
| action | #7C302B | #713530 |
| action-text | #FFF1D6 | #F4E4CE |
| success | #24582F | #9ED49E |
| warning | #785015 | #EFCF83 |
| danger | #782C29 | #FFAAA2 |
| focus | #765927 | #DFC18A |

Contrast calculations (sRGB relative luminance): parchment text/surface 11.33:1, muted/panel 6.20, action text/action 8.12, success/panel 5.72, warning/panel 4.86, danger/panel 6.56; dark text/panel 9.46, muted/panel 6.35, action text/action 7.47, success/panel 7.38, warning/panel 8.32, danger/panel 6.88. Accent on parchment panel 4.45:1: do not use as normal-sized text there. Focus and borders must be tested against adjacent surfaces. These are palette calculations, not accessibility certification.

## Typography and spacing

Local Martel 400/800 for sheet and section headings; local Roboto variable for body, forms and tabular numbers. Use Harn script fonts only as optional ornament, not labels or required instructions. No external fonts or textures. Proposed heading 20–24px, section 15–17px, body 14px, table 13–14px, secondary 12px minimum at default scaling. Use rem or equivalent scalable units; verify user zoom. Spacing scale 4/8/12/16/24px; row target 32px compact and 38px comfortable, controls at least 24px with adequate spacing; keyboard focus visible. Prefer native buttons, labels, accessible names and tooltips that supplement rather than replace labels.

## Layout and character header

Retain native resizable Foundry window chrome. Default 780×640 for character/creature initially; 700×640 container and 560×550 items. UI2 must compare 780×640, 960×760 and 600×640; smaller sizes should reflow rather than hide actions. No final minimum width until testing. Header: editable portrait, name, occupation (character), move effective/base, UP, PP and Shock Index. Keep Shock Index explicitly labeled; do not rename it to health or endurance or change its calculation. Creature identity/species and container capacity retain their distinct fields. Limited views remain separate templates; no private stats in limited headers. Header compact, tabs visible and content independently scrollable; no sticky region that consumes excessive space at narrow widths.

Preserve existing tab IDs and initial Facade behavior: facade, profile, skills, combat, esoteric, inventory, macro, effects. Display labels Façade, Profile, Skills, Combat, Esoterics, Gear, Macro, Effects. Use text labels with optional icons, active indicator and keyboard navigation; no icon-only navigation. Container retains two tabs. Tab state survives rerender.

## Surface specifications

- Facade: preserve public portrait and public description; responsive side-by-side then stacked; native rich-text editing as currently permitted.
- Profile: fourteen current abilities, effective value prominent, base value editable and explicitly labeled; separate d6/d100 actions with accessible names. Keep current identity, biography and traits fields; do not add invented statistics. Read-only derived values distinguished by structure, editable fields by border and focus, rollable actions by button affordance.
- Skills: filter, category headings (Physical, Communication, Combat, Craft, Magic, Ritual), name, SB, ML, EML, notes, Piety for ritual, improvement flag, create/edit/delete controls. EML emphasis without implying editability. Preserve modifier-key fast-forward, improvement roll and flag behavior. Avoid hiding critical columns; at narrow width wrap notes or use local scrolling.
- Combat: statistics (fatigue, initiative, dodge, encumbrance, endurance, injury, shock, stumble, fumble and existing damage action), melee/missile tables, injuries and armor locations. Preserve every existing column/action including B/E/P/F, AML/DML, HR/IL, range controls, healing and creature Template. No new body diagram as a replacement for exact location data. Optional anatomy visual later only if mapped accurately. Show severity/status with words or icons plus color.
- Gear: preserve name filter, carried/equipped state, quantity, weight, container nesting, drag/drop, sorting, move quantity, item CRUD and totals. Use explicit state indicators and accessible labels; do not change capacity or load rules. Gear row density and column behavior require narrow-width testing.
- Esoterics, Macro, Effects: preserve all existing fields and actions; use shared table and form primitives. No changes to spell, invocation or psionic resolution. Native effect editing and permission boundaries preserved.
- Items: consistent header and form grid, Properties/Description/Macro/Effects where supported, retain explicit description edit/save/cancel, associated skills and armor location controls.
- Chat: clear action/result heading, actor/target, roll target/modifier/result, labeled outcome (CF/MF/MS/CS where already present), expandable details only if accessible and existing actions remain visible. Preserve damage and defense action payloads and historical chat compatibility. Scope styles to .hm3.chat-card; never alter other systems' chat. Native dialogs keep native chrome.

## Component contracts and implementation

UI3 introduces tokens and scoped primitives for header, stat field, tabs, section heading, action button, list header/row, state indicator, input, empty state and focus. Use Handlebars partials only after proving shared contracts, with explicit context parameters and local preload. Preserve data-tab, data-item-id, data-edit, data-action, existing form names and interaction selectors; change selectors only together with handlers and tests. Reuse existing V2 controllers, avoid parallel rules implementations and avoid a new UI framework. Reduce !important incrementally; do not blanket-remove compatibility styles. Prefer container-aware sizing and local overflow. Generated CSS stays verified by CI; Sass module migration separate.

## UI2 mockup deliverables and approval gate

Create full-size browser-rendered, non-production mockups for character header plus Profile, Skills, Combat and Gear, both themes, same fictional data and 780x640 baseline; also show narrow and expanded behavior. Facade preview and limited-view privacy review required. Include editable vs derived vs rollable states, long labels, empty states, injured and healthy examples, keyboard focus, dense tables and scroll behavior. Mockups must identify demo-only values, must not claim working rules, and must not alter runtime or world data. Maintainer approves palette, header, tabs, density, control affordances and layout before UI3. Capture actual v2.0.1 baseline screenshots before replacing production UI; no personal campaign data committed.

## Acceptance

Each UI increment: exact-head CI, baseline vs revised screenshots, GM/owner/limited permissions, keyboard and focus, 100% and 200% zoom checks, narrow/default/expanded sizes, long labels, no inaccessible actions, no unrelated CSS leakage, no external resources, no new console errors. Test retained data and behaviors (form saves, tab state, drag/drop, editor cancel/save, rolls and chat authorization) appropriate to scope. Aim for WCAG 2.2 AA contrast and interaction requirements; actual conformance must be measured. Preserve legacy fallback until migrated surfaces accepted. Release only after UI8 full regression.

## Decisions awaiting approval

Parchment as default, client-local theme setting, legacy transition fallback, unchanged tab labels/IDs and current initial tab, provisional dimensions/density, no decorative anatomy replacement. Stable update automation and local ignore validation remain separate maintenance items.
