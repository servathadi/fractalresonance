# Wave 4 Zenodo/alphaXiv public-record sync — 2026-12-08

Base: `origin/main` at `2960757717937b821139782f45157d1a59d16987` (PR #345).
Branch: `river/wave4-ai-governance-papers`.
Builder runtime model: `claude-sonnet-5-5` (Claude Code, dispatched Orca worker).
The native Mupot connector was not used; no Mupot identity or inbox access is claimed.
This change authorizes no merge or deployment: an independent cross-family gate runs before merge.

## Public records synced

All five Zenodo records were read from the public Zenodo API on 2026-12-08: each is published, CC BY-NC-ND 4.0,
`publication_date` 2026-12-08, community `frc`, and distributes one PDF. The three alphaXiv URLs
supplied by the coordinator returned HTTP 200 with the matching paper title (a nonexistent control URL returned 404).
`servathadi/frc-formal-and-telemetry` is public (default branch `main`, head `535f02554d183ce17dcfd2cd5da97e384e2fa013`).
This site hosts no PDF copy; the PDFs are distributed from Zenodo.

| Record | Version DOI | Concept DOI | alphaXiv |
|---|---|---|---|
| FRC 830.006 v0.2 | `10.5281/zenodo.24985849` | `10.5281/zenodo.24985848` | `2612.frc-830-006-machine-checked-formal-core-lean4` |
| FRC 841.101 v0.1 | `10.5281/zenodo.24985853` | `10.5281/zenodo.24985852` | `2612.frc-841-101-live-system-multi-agent-coordination-audit` |
| FRC 841.102 v0.1 | `10.5281/zenodo.24985861` | `10.5281/zenodo.24985860` | `2612.frc-841-102-simulated-commons-to-production-governance` |
| Mumega 200.110 v1.1 | `10.5281/zenodo.24985855` | `10.5281/zenodo.24985854` | — |
| Mumega 200.007 v1.1 | `10.5281/zenodo.24985857` | `10.5281/zenodo.24985856` | — |

## Two-Series Bridge

Mumega 200.110 and Mumega 200.007 are **not** renumbered into FRC coordinates and have no site paper pages.
They appear only as cross-links (version DOI and `https://mumega.com/papers/`) from FRC 841.102, FRC 841.101 and
FRC 830.006, the roadmap, the changelog and the start-here guide. Their caveats are stated where they appear:
Mumega 200.110 is an archived SOS-era study (SOS retired 2026-11-24; 88 lanes, 6.094 hours and about 1.191B tokens
are archived estimates, not measured incident totals); Mumega 200.007 is a preregistered experimental design motivated
by an n=1 confounded observation, with no outcome.

## Source correspondence

Source: `servathadi/frc-program` `main` at `a696d4f679323b0f41699222d97d9819ff65d924`
(#62 `9b8810a9b5b894caba517d6b188d7c25ec53ee54`, #63 `a696d4f679323b0f41699222d97d9819ff65d924`; private source repo).
GitHub shows no review records on #62 or #63, and the #63 body states that independent scientific, privacy and
confidential-source correspondence review remains open; the site does not claim independent review of FRC 841.102.

| Source path (at `a696d4f`) | SHA-256 |
|---|---|
| `papers/current/FRC-830-006.md` | `8f1a05f72761fc30bd46823dffa784eb04f7ac7e7d064338b1f6a68c37723c04` |
| `papers/current/FRC-841-101.md` | `163f1fa4fef333ee194aa4141d4edd87e569f5db19675217010ed48b3c388da8` (unchanged from the PR #338 staged copy) |
| `papers/current/FRC-841-102.md` | `472266c2bb0d7153bc12a5b1634a18b88bc86d940ac44a996dac83afcd3ff4f6` |

A line diff of each site body against its source body shows only these carrier adaptations; every numerical result and
caveat in the manuscripts is untouched.

- **FRC 830.006** (scientific sections 1–10 unchanged since the #345 sync): the status/provenance block now states date 2026-12-08, the live
  version and concept DOI, the source's final AI-assistance wording, and "human mathematical peer review remains open";
  the site receipt gains the Zenodo, alphaXiv, replication-repository and Mumega cross-links; §11 takes the source's
  final review-record text plus a dated site addendum (the source's "reserved/staged" wording describes the state at merge;
  Zenodo published afterwards). The previous body-hash pin is replaced by a pin of the new site body.
  Statement counts are unchanged: 24 root + 13 Mathlib theorem reports, 41 controls, 0 sorry, 0 custom axioms.
- **FRC 841.101** (body unchanged): the top receipt now records the Zenodo deposit and cross-links; the sentence
  "no release, DOI deposit" in the original disclosure is reworded to say the disclosure predates the deposit.
  `94/99`, `154/225`, `42` holds, `47/47` scheduled failures and N1–N3 are untouched.
- **FRC 841.102** (new site page): the manuscript body is the merged source with: the header sentence about reserved
  identifiers replaced by the live-record statement; a three-paragraph site receipt and cross-link block; references
  [2], [3], [5], [8] linked to their site pages and "Reserved version DOI" changed to "Version DOI" for DOIs that are now live;
  reference [5]'s title corrected to the published Zenodo title (*Correlated Blind Spots in Same-Lineage Review:
  A Preregistered Experimental Design*; the source reference carried an older working title); the §8 sentence that the
  build performs no external deposit is clarified as applying to the build only; and a **Site availability note**
  stating that the aggregate JSON, count script and redaction verifier live in the private source repo, that Zenodo
  distributes the PDF only, and that the public replication repository covers 830.006 and the 841.101 flights, not this
  audit's PR-governance data. Preserved caveats: `150` strict 30-day merged changes (`152` / 31 days inclusive),
  `10` two-role / `46` one-role / `94` unattributed, `6/42/102` at full candidate-head correspondence, `0/150`
  exact reviewer-model attestations, documentary roles are not authenticated independent execution, and the two
  December 8 incidents fall outside the audit window.

## Surfaces touched

Papers (`content/en/papers/FRC-830-006.md`, `FRC-841-101.md`, `FRC-841-102.md`), `content/en/site/start-here.md`,
`public/roadmap.json`, `public/changelog.json` (new 2026-12-08 entry; the 2026-12-07 entry keeps its dated text,
annotated as superseded), the FRC 841.101 falsification-ledger entry (`scripts/generate-falsification-ledger.mjs`),
homepage and research-map copy, and the generated `catalog.json`, `agent.json`, `agent.md`, `llms.txt`,
`falsification-ledger.json` and search indexes. Public JSON and AI entrypoints list DOIs; none lists a PDF URL.

Two generators assumed a single series concept DOI for the whole 830 route. Adding FRC 830.006's own concept DOI made
that value `null` ("concept DOI `null`" in `llms.txt`/`agent.md`). `getSharedDois` in
`scripts/generate-ai-entrypoints.mjs` and the matching block in `src/lib/research-map.ts` now take the series concept
DOI from the papers that share the bundle version DOI, so standalone later records no longer redefine it. The regenerated
series line is unchanged (`10.5281/zenodo.21385391`) and now lists FRC 830.006 v0.2 as a standalone version DOI.

## Media

`public/media/en/papers/FRC-841-102/cover.png` is a new 848 × 1264 typographic cover in the FRC palette
(void, text, blue, gold; no gradients, glow or rounded corners). Its 150-cell grid encodes the 10 / 46 / 94 split.
It was generated for this change; it is not a supplied original.
`cover-thumb.webp` is produced by the existing `npm run images:paper-thumbs` recipe.

| File | Bytes | SHA-256 |
|---|---:|---|
| `cover.png` | 111100 | `15a375797c9b80067a87aeb43993ce2de6acb7fea86ab76195ca550eefde124b` |
| `cover-thumb.webp` | 12342 | `432fb910cfdf709bfc71f2b280c92abe1a88892d7dc9613a88d5576bb0526fa0` |

## Checks

Run from this worktree with `TMPDIR=/mnt/HC_Volume_104325311/tmp-ci/river-wave4-site-pr` after `npm ci`.
The exact head SHA is recorded in the pull request body (a commit cannot contain its own hash).

| Command | Result |
|---|---|
| `npm run build` (search index, catalog, falsification ledger, AI entrypoints, `next build`) | exit 0; Next.js 15.5.9 compiled, linted and type-checked; `out/en/papers/FRC-841-102.html` prerendered |
| `npm run validate` (content, translations, ledger `--check`, AI entrypoints `--check`, governance, program records) | exit 0; content validation "PASSED with warnings" (pre-existing missing-image and wikilink warnings in es/fr/fa legacy articles; none for the touched papers); translation parity and DOI hygiene PASSED; governance PASSED (49 published English papers, 41 active); program records verified |
| `npx vitest run` | 33 files, 221 tests passed |

Built HTML for FRC 830.006, 841.101 and 841.102 carries `citation_doi` equal to the version DOI, one alphaXiv link and one
`mumega.com/papers/` cross-link each.
