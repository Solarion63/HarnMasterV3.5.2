# Development Status

- **Published stable baseline:** v2.0.0, commit `c92d7743f857d303eaf0d01bcf83a8146cac5c31`. PR #41 passed all automated checks and all 13 maintainer runtime acceptance tests; the tagged release is published with the stable manifest and installation ZIP.
- **Active phase:** v2.0.1 maintenance preparation: maintainer attribution, strict build audit, and LevelDB staging safeguards. No gameplay or UI changes. CI, package verification, runtime attribution and stable update acceptance are pending.
- **Maintainer:** Solarion63, responsible for the V14 edition's development and maintenance. Original authors and third-party credits remain preserved.
- **Security:** v2.0.0 build audit reported zero vulnerabilities and did not use the temporary braces exception. v2.0.1 removes that exception and blocks all high/critical findings.
- **Compendiums:** source and compiled LevelDB records must agree; CI validates without writing to protected branches.
- **Artifact cleanup:** configured; first dry run (39269911567) protected all 12 examined artifacts. Actual deletion remains unverified.
- **V13 archive:** `archive/foundry-v13-master-before-v14-promotion` at `d976e5afd159476668f001a2929ffe720fc6353c`.
- **Next:** complete v2.0.1 and its stable update test, then design v2.1.0 UI modernization. Stable publication automation remains a separate planned maintenance task. Rules expansion remains in [the backlog](../DEVELOPMENT-BACKLOG.md).
