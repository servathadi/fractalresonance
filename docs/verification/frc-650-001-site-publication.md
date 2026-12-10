# FRC 650.001 v0.1 — publication and license reconciliation

Date: 2026-12-10. Audited site commit: `8a77ac3b6e2f8e89b2d8c238e9dc342c766fc0fc`.
Runtime model: `gpt-6.1-sol`, effort `high`, observed in the local runtime record.

## Review findings addressed

- P1-1: Carrier metadata, publication banner and reading guide now report the published Zenodo v0.1 record, concept DOI, alphaXiv mirror and completed manuscript R2 technical gate. The full AI digest lists 36 live publication records, including this paper.
- P2-1: The AI generator loads declared paper licenses, normalizes spelling of the site default, and emits explicit per-paper declarations for different terms. FRC 650.001 is CC-BY-4.0 in all four AI entrypoints and in its JSON route. Qualified external-artifact terms on FRC 787.787 are also carried through verbatim; the site default remains unchanged.
- P2-2: Internal checkout route names are removed from both earlier receipts and this receipt. Earlier stage descriptions are explicitly historical; the original exact snapshots remain in their preceding commits.

## Publication receipts

The coordinator supplied verified live facts dated 2026-12-10:

- [Zenodo record 25065266](https://zenodo.org/records/25065266), created `2026-12-10T19:47:39Z`, published v0.1, CC-BY-4.0, accepted into the [FRC community](https://zenodo.org/communities/frc).
- Version DOI [10.5281/zenodo.25065266](https://doi.org/10.5281/zenodo.25065266); concept DOI [10.5281/zenodo.25065265](https://doi.org/10.5281/zenodo.25065265).
- Live [alphaXiv public discussion mirror](https://www.alphaxiv.org/abs/2612.frc-650-001-synchronization-dissipation-reciprocity).
- Claude (`claude-opus-5-5`) manuscript R2 GREEN, P0 0 / P1 0 / P2 0, on the frozen PDF hash below. This is an internal independent technical gate, not external journal peer acceptance. The earlier site gate identified the three carrier/license/receipt findings addressed by this change; this local correction does not certify its own independent site recheck.

The web reader could not access the publication pages during this task. Publication metadata is therefore grounded in the coordinator's supplied verified receipts; no additional live-access claim is made here.

## Frozen material integrity

| Material | Bytes | SHA-256 |
|---|---:|---|
| Frozen PDF | 451174 | `98f2d989e80b50cf2bbdd527517f7a118637c1b311d40c1ffabe86021764d68d` |
| Frozen Figure 1 PNG | 199639 | `c941dbb30b619a9082ba66fa1d65644b6f2583fa6dd35681dd00095e67bc35c8` |

The PDF MD5 is `3ae51acc32933f775680f203db157c29`, matching the supplied Zenodo file receipt.
The scientific body, including its closing frozen-manuscript release note and references, is unchanged: SHA-256 `73b3ad1627afcc73eb94d7dd6a9709f32d45ccadfbe699af741bd44b5149eb92` for the exact site text from the manuscript subtitle through the end of the file. A carrier note explains that publication occurred after that frozen text was prepared.

## Verification

Verification uses the assigned `TMPDIR`; the established serial test runner budgets are unchanged.

| Command / check | Result |
|---|---|
| Catalog, search and AI regeneration | Exit 0; all four AI files generated deterministically |
| `npm run validate`, repeated after build | Exit 0; 91 content items, 549 Markdown files scanned, 33 translated papers; governance, AI synchronization and program records pass |
| `CI=1 npm test -- --run --maxWorkers=1 --pool=threads --testTimeout=30000` | Exit 0; 35 files, 244 tests passed; duration 92.96 seconds |
| `NEXT_TELEMETRY_DISABLED=1 npm run build` | Exit 0; compilation and type checking pass; 1128/1128 static pages and 2/2 exports |
| Frozen PDF, PNG and scientific-body comparisons | All byte-identical to the audited inputs |
| Exported carrier and license checks | Live record/mirror, R2 scope, publication timing note and CC-BY-4.0 verified; no obsolete release-stage terms in the active carrier or FRC 650.001 AI records |
| Receipt hygiene and `git diff --check` | Pass; no internal checkout route name or machine path in any of the three receipts |

The 141 legacy validation warnings remain confined to 33 unchanged source files. The existing typeless-module build warning is unchanged. No assertion or test case was skipped. The first full run caught a top-of-file link placement regression caused by the new license list in `agent.md`; moving the list below the existing links restored that unchanged contract before the final passing run.

| Exported artifact | Bytes | SHA-256 |
|---|---:|---|
| `out/paper-pdfs/FRC-650-001.pdf` | 451174 | `98f2d989e80b50cf2bbdd527517f7a118637c1b311d40c1ffabe86021764d68d` |
| `out/llms-full.txt` | 169369 | `51d19be4db8b2cd70f205950aa6075c98fa57a75219f361aaf3ebf04fe083922` |

All four exported AI files match their generated public counterparts byte-for-byte. The exported page payload contains the current publication banner, exact public URLs, internal technical-gate scope and timing note before the unchanged manuscript. The live table has exactly 36 paper rows and its stated count agrees. Public/exported PDF and PNG bytes match the audited Git inputs; neither frozen asset is modified by this commit. The historical footer remains within the unchanged manuscript and is explicitly contextualized by the carrier note.

This work is local only. No push, PR, merge or deployment is authorized or performed by these receipts.
