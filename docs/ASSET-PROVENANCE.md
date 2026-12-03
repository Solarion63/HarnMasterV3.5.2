# Asset provenance registry

Initial inventory: 2026-12-03, master commit 2d46a05a9949fead3500e2459ef52bab4239de43.

[ASSET-PROVENANCE.csv](ASSET-PROVENANCE.csv) tracks 453 binary font and graphical files (422 SVG, 25 raster, 6 fonts) under fonts/, images/ and ui/. Two accompanying OFL text notices are referenced separately; no audio files were found in the audited tree. This is an inventory, not clearance to redistribute.

## Status definitions

- documented: bundled license notice exists, exact upstream binary/version not independently matched.
- candidate: individual source page and license identified but local artwork has not been matched by geometry or binary comparison.
- conflicting-or-incomplete: conflicting metadata or missing primary license evidence.
- unresolved: no individual provenance confirmed.
- verified: reserved for assets with matched source, applicable license and documented modifications/attribution obligations; none claimed in this initial inventory.

Each row records path, Git blob SHA, size, category, status, creator, license claim, source URL, modifications and evidence notes. Unknown modifications must not be interpreted as unmodified. When an asset changes, recheck its blob SHA and provenance; preserve earlier notices.

## Initial findings

- 3 documented (Martel and Roboto files; bundled OFL notices).
- 3 conflicting-or-incomplete (Lakise, Runic, Lankorian Blackhand). Independent typography reference https://luc.devroye.org/runes.html credits Amir El Habashy for the 1995 digital Harn fonts. Historical source lead: https://www.rollenspiel-almanach.de/harnworld-harnmaster-schriftenfont/ identifies MouserFonts. Neither establishes redistribution terms. Upstream https://github.com/HeroicLands/HarnMaster-3-FoundryVTT repeats inherited CC BY-NC-SA claims. Blackhand embedded OFL claim remains unresolved.
- 3 candidate Game-Icons assets: Abbot meeple, Abdominal armor (Delapouite), Anvil impact (Lorc). Source pages identify CC BY 3.0. https://game-icons.net/faq.html describes attribution requirements. Do not equate a filename match with confirmed artwork identity.
- 444 unresolved, including ten deity PNGs. Published Harn religious artwork is a potential source lead only; no exact source or permission established. Historical screenshots and other raster graphics also remain unresolved.

## Next steps

1. Obtain original font license records and publisher guidance on deity art; preserve inherited notices pending resolution. Consider optional decorative fonts and reliable fallbacks in UI modernization.
2. Compare local SVG path geometry against a pinned upstream Game-Icons collection; review transforms, backgrounds and colors; record source and modifications. For unmatched assets investigate Noun Project and other original sources. Do not assign rights solely by filename.
3. Review artwork and screenshots for additional embedded rights. Replace or exclude uncleared assets only through a separate approved remediation and migration plan.
4. Add a future CI inventory guard for missing rows or changed hashes, and a release-stage clearance gate after the maintainer defines approved dispositions. A registry entry alone does not permit redistribution.

Related: [licensing audit](LICENSING-AUDIT-2026-12-03.md), [third-party notices](../THIRD_PARTY_NOTICES.md). No runtime or asset changes.

## SVG matching utility

The development-only Node.js utility uses a clean local checkout of the Game-Icons repository pinned to commit `82d948812bfe3f269ef8f731dcdb07b08160edc4`. It requires Node.js 22 and Git, with no additional npm dependency. From the HM3 repository root:

```powershell
git clone https://github.com/game-icons/icons.git ../game-icons-reference
git -C ../game-icons-reference checkout --detach 82d948812bfe3f269ef8f731dcdb07b08160edc4
node --test scripts/test-audit-icon-provenance.mjs
node scripts/audit-icon-provenance.mjs ../game-icons-reference ../hm3-icon-audit.json
```

The JSON report is written only to a new file; it never overwrites the provenance registry or modifies assets. It distinguishes byte-identical files, conservative path-geometry candidates (including canonical background removal), ambiguous matches, unmatched supported SVGs and unsupported constructs. It does not claim visual equivalence, normalize transforms or infer licenses. Review candidate source pages, creator attribution, modifications and applicable terms before changing a registry status. The optional third CLI argument selects a different local SVG directory. The default scans images/icons/svg; other graphics require separate review. The pinned reference stays outside the HM3 repository and is not distributed with the system. CI runs synthetic fixture tests without downloading external artwork.
