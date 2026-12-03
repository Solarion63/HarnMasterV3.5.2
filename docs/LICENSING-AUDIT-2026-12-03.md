# Licensing and intellectual property audit — 2026-12-03

## Scope and disposition

Baseline: master e60b12d97ec11d452123b1173ebc29c9fb29bdf2; published v2.0.1 tag df49d52db710c910cacde3c5bdf1688ecbe2b05d. Reviewed recursive Git trees, notices, license, manifest, selected runtime and compendium source files, packaging workflow, release metadata, and an older maintainer-supplied ZIP. This is a distribution-risk assessment, not legal advice or a finding of infringement. No publisher authorization has been established by this review. Do not interpret the GPL, inherited credits or HarnFanon disclaimer as a blanket license for publisher content.

**Recommendation:** defer expanded promotion and official Foundry listing until high-priority content and provenance questions are resolved. Existing public releases warrant prompt review, not automatic clearance. Do not rewrite history or delete assets without a separately reviewed remediation plan.

## Findings

| Area | Evidence | Disposition |
| --- | --- | --- |
| Software | LICENSE contains GPL v3; README lineage corrected in PR #45 | Preserve copyright notices, modification notices, license and corresponding source for each release; confirm upstream contribution terms. |
| Audio | Older ZIP has eight OGG recordings (grunt1–5, shield-bash, swoosh1–2); master and v2.0.1 tag have none; module/settings.js supports custom audio or Foundry core defaults | Prior remediation retained. Inspect actual release ZIP and historical release assets; add packaging regression guard. |
| Interface fonts | Martel Regular/ExtraBold, Roboto Variable; fonts/Martel-OFL.txt and fonts/Roboto-OFL.txt present | Favorable subject to source/version verification and inclusion of notices. |
| Harn Lakise and Runic | Exact Git blob matches to uploaded binaries: ec235361e4ae90785ad9365a8fc1dc9a6751e7cc and d045e17f67a1af802a76a669d6aced4f6bd9a14d; font name records credit Amir El Habashy (1995), no embedded license | Inherited Crossby/CC BY-NC-SA 3.0 AU claim not independently established; obtain original distribution terms and confirm both script and font rights. |
| Lankorian Blackhand | Exact blob 54e335dfbc2652be86e800bbb0babc57a30ef95d; embedded designer Mitchell Gore, manufacturer Third Wave Design, license SIL Open Font License | Conflicts with inherited CC BY-NC-SA notice; confirm original license/version and copyright statement before changing notices or shipping. |
| Graphics | 422 SVGs; 10 deity PNGs; 13 historical help screenshots; searchicon.png and ui/parchment.jpg | Preserve inherited credits; create asset-to-source/license/creator/modification registry; resolve deity art and other uncertain assets or replace/exclude. Sampled abbot-meeple.svg and mental.svg have no visible attribution metadata in inspected opening text. |
| Placeholder libraries | lib/some-lib/some-lib.css and some-lib.min.js are zero bytes | No substantive library content identified; cleanup optional. |
| Character pack | 105 top-level records including folders; sampled Mental Conflict and Physician descriptions empty, structured skills and source refs | Review all records, including notes/macros and mechanical table scope. |
| Possessions pack | 125 top-level records including folders; sampled Broadsword/Falchion descriptions empty, mechanical stats and source refs | Review full tables and any narrative fields. |
| Esoterics pack | 424 top-level records including folders; sample description HTML lengths: Ablarin's Field 1130, Agrik's Respite 392, Althea's Lamp 415, Anvil of Pytama 625, Aron's Thought 1486, Telepathy 1108 | **High priority**: establish rights for prose, tables, distinctive names and artwork; compare sources and obtain written permission or remove protected expression from public distribution. Sample is not a verbatim-copy determination. |
| System Help | 20 top-level records including folders; full journal text not reviewed | Review inherited help prose, embedded images and links. |
| Rules code and documentation | config.js includes combat tables; creature template guide explicitly sources Bestiary armor values | Distinguish methods and individual mechanical values from protected expression, compilations and artwork; review complete tables and terminology with publisher. |
| Packaging | .github/workflows/package-release.yml stages git archive, removes _source directories but retains compiled packs and most other repository files | Removing source JSON does not remove content from LevelDB. Verify staged file list, notices, exact release ZIP and corresponding source. Actual ZIP bytes not inspected in this audit. |

Release metadata reports hm3-2.0.1.zip, 2,623,765 bytes, SHA-256 999d500c8463f65b08c412f80c675004ac8dec9cfd2ee7b94e75d3145a99ecf1; digest is GitHub-reported, not locally recalculated.

## Remediation plan (proposed, not implemented)

1. Ask ToastyGM for any existing publisher permissions and original asset/font provenance; confirm whether any permissions extend to derivative distributions. Contact Columbia Games for written clarification of free system distribution, mechanical data/tables, spell/ritual/psionic descriptions, deity imagery, trademark wording, and official Foundry listing. Identify other relevant rights holders as needed.
2. Inventory all source and compiled compendium content, distinguish original prose, mechanical fields and publisher-derived expression, and record evidence per asset/record. If authorization is unavailable, retain mechanical support and references where appropriate, remove or replace uncleared expression, and provide local user-supplied content import or an explicitly authorized optional module. A private repository alone is not permission to distribute.
3. Resolve decorative font discrepancies and build the graphics attribution registry. Replace or exclude assets without sufficient provenance; preserve existing notices. Verify old world item images and font fallbacks before changing paths.
4. Add a release-stage rights/asset inventory check, license-file assertions, audio regression guard, and compendium parity/content checks. Test actual release ZIP and migration compatibility. Assess historical public releases, tags, archives and artifacts; seek guidance before any takedown or history rewrite.
5. Review current Foundry licensing and AI-content requirements before listing. Record publisher response and maintainer approval as release gates.

## Reference materials

- https://www.gnu.org/licenses/gpl-3.0.en.html
- https://www.copyright.gov/register/tx-games.html
- https://creativecommons.org/licenses/by-nc-sa/3.0/au/
- https://openfontlicense.org/
- https://game-icons.net/about.html
- https://help.thenounproject.com/hc/en-us/articles/200509928-How-do-I-give-creators-credit-in-my-work
- https://foundryvtt.com/article/licensing-guide/
- https://foundryvtt.com/article/ai-policy/
- https://columbiagames.com/harn/t4/t4-contact.html

## Limits

Targeted sample, not a file-by-file rights clearance. No original font distribution archives, complete rulebook comparisons, rights-holder correspondence, actual release ZIP bytes, or full historical asset review were available/verified. No runtime, manifest, content, license claims or asset changes are made by this report.
