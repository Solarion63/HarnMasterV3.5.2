# Development Status

- **Published stable baseline:** v2.0.1, release commit `df49d52db710c910cacde3c5bdf1688ecbe2b05d`. Maintainer reported publication, successful automated verification and all seven focused runtime acceptance tests. v2.0.0 remains the preceding accepted V14 baseline.
- **Release in preparation:** v2.0.2, packaging the correctness fixes from PRs #49, #52, #54, #57 and #59, each runtime accepted before merge. It becomes the published baseline once the GitHub release is created from the packaged artifact.
- **Active phase:** v2.1.0 UI modernization. UI0 architecture audit (PR #43) and UI1 visual design specification (PR #44) are merged documentation; UI2 mockups and implementation remain pending. Public distribution readiness is a separate planned workstream.
- **Maintainer:** Solarion63, responsible for this V14 distribution. ToastyGM solely created the original system; Valcorin subsequently shared a V13-compatible adaptation, which provided the basis for Solarion63's work. See [README project history](../README.md#project-history-and-credits).
- **Security:** v2.0.0 build audit reported zero vulnerabilities and did not use the temporary braces exception. v2.0.1 removes that exception and blocks all high/critical findings.
- **Compendiums:** source and compiled LevelDB records must agree; CI validates without writing to protected branches.
- **Artifact cleanup:** configured; first dry run (39269911567) protected all 12 examined artifacts. Actual deletion remains unverified.
- **V13 archive:** `archive/foundry-v13-master-before-v14-promotion` at `d976e5afd159476668f001a2929ffe720fc6353c`.
- **Next:** UI2 mockups and maintainer approval, followed by incremental UI implementation and regression testing. Review licensing, migration and update routing before public distribution. Stable publication automation and eligible artifact deletion verification remain separate maintenance work. See [the reconciled backlog](../DEVELOPMENT-BACKLOG.md).
