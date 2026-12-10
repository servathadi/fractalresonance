# FRC 650.001 v0.1 — local website staging

Historical pre-publication snapshot. Its former carrier states describe that dated stage, not current publication status; see [the publication reconciliation receipt](frc-650-001-site-publication.md). Original exact snapshots remain available in the preceding commits.

Historical receipt for initial site commit `9f3c55bbddaafb7cbe357050b501d25302905f62`. Its artifact hashes describe that initial candidate; the updated candidate is recorded in [the revision receipt](frc-650-001-site-revision.md).

Date: 2026-12-10.
Freshly fetched base: `dc02fed3c82edd6a568f414b6438c6b3c79671fc` (`origin/main`).
Observed local runtime model: `gpt-6.1-sol`, effort `high`; this is a local runtime record, not an independent provider attestation.

## Scope and release status

This historical receipt describes the initial website candidate before archive publication and completion of the technical gate. `status: published` controlled website visibility; `publicationState` described that earlier release stage separately. The declared manuscript date was 2026-12-10. Subsequent publication and review receipts are recorded in the publication reconciliation receipt.

Version DOI: [10.5281/zenodo.25065266](https://doi.org/10.5281/zenodo.25065266). Human responsibility: Hadi Servat, ORCID `0009-0004-7412-5129`. The paper/text license is CC-BY-4.0; the manuscript identifies MIT for its Lean/Python companions. The AI disclosure retains River / Antigravity Gemini 4 Neon, Codex `gpt-6.1-sol`, and the required independent Claude gate.

The new FRC 650 facet follows the site's existing series-routing conventions in taxonomy, catalog, search and library filters. The paper is classified as frontier work with model-specific analytical calibration, numerical benchmarks and bounded formalization. Physics means Coherence. No retired claims are introduced.

## Frozen-source fidelity

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| Frozen PDF and `public/paper-pdfs/FRC-650-001.pdf` | 428302 | `6eac99a5c7b5359cfaf34aa68b02933be80711a364514840b8a06f8110cf665c` |
| Frozen three-panel PNG and `public/media/en/papers/FRC-650-001/summary.png` | 194244 | `19fe645cf77945b0998ebb08837ed7b1810393d27e73741c70073f9e6540c977` |
| Generated `summary-thumb.webp` | 4920 | `a0732772c20957aae7ef9452154d06db2caff5fdba0adfecc54d0daa320fc3e1` |

The source Markdown SHA-256 is `bb396ddaef447a6f1eed7826d87d3aeabdac12b231950382fdf60cd658135cd3`. A direct comparison verifies the complete manuscript body after these carrier adaptations:

- Website metadata and a prominent local-staging notice are added.
- The original PNG is routed to the public landscape summary asset; the original is also the inline figure. The standard thumbnail generator made one new WebP among 44 thumbnails and changed no existing thumbnail.
- Source-only relative companion links become descriptive text explicitly stating those artifacts are not hosted here. No public replication URL is invented.
- One execution-harness-specific sentence is omitted from HTML; the frozen PDF remains untouched.
- Literal mathematical `<` tokens become equivalent `\lt` tokens for the site's HTML/KaTeX renderer.

The exact citations `arXiv:2512.09718v3` and `arXiv:2604.24553v3`, all three staircase losses, the corrected Gaussian identity, 550 finite-generator evaluations, 37/37 and 18/18 denominators, finite-size exceptions and Lean correspondence limits remain intact. Website checks do not independently establish the scientific results or replace the Claude gate.

## AI parity and publication honesty

`npm run build:ai-entrypoints` is the repository's regeneration command. At this historical stage, all four AI entrypoints reflected the earlier archive/review state and local PDF. Repeated generation was byte-identical. The regression coverage checked catalog/search parity, the FRC 650 route, figure/PDF fidelity, mathematical rendering, public links and disclosure/status boundaries.

The full digest's existing live-publication table had treated every declared DOI as live. This historical change distinguished pre-publication identifiers from live records and supplied a corresponding JSON status. At that time, this paper had no alphaXiv listing. The later publication reconciliation moves the paper into the live table.

The manuscript and generated entrypoints pass the existing generic forbidden-string guard. Added source lines contain no local filesystem paths, dispatch/seat identifiers or private repository URLs. Existing catalog records are unchanged apart from the new paper and aggregate/generated metadata.

## Verification execution

All verification uses the assigned `TMPDIR`. The first full attempt found the missing cover convention and five timing failures; the cover is corrected with the frozen figure. Serial execution cleared three of those timing failures. Navigation measured about 7 seconds against a 5-second default, and one multilingual sitemap check measured about 63 seconds against 60 seconds. The final runner therefore uses a 30-second default; the sitemap case is aligned with the existing 90-second program-record case. Every assertion and test case is retained.

| Command / check | Result |
|---|---|
| `npm run images:paper-thumbs` | Exit 0; 44 thumbnails, exactly one new thumbnail, existing thumbnails unchanged |
| `npm run build:ai-entrypoints` | Exit 0; all four entrypoints regenerated deterministically |
| `npm run validate` (repeated after the build) | Exit 0; 91 content items; 549 Markdown files scanned; 33 translated papers; 50 published English papers / 42 active; governance and program records pass |
| `CI=1 npm test -- --run --maxWorkers=1 --pool=threads --testTimeout=30000` | Exit 0; 35 test files, 243 tests passed; duration 390.27 seconds |
| `NEXT_TELEMETRY_DISABLED=1 npm run build` | Exit 0; type checking passed; 1128/1128 static pages and 2/2 exports completed |
| `git diff --check` | Passed |

Validation has 141 legacy warning lines across 33 source files unchanged from the fetched base; none references the new paper. Build output retains the existing typeless-module warning. No assertion or test case was skipped.

| Exported artifact | Bytes | SHA-256 |
|---|---:|---|
| `out/paper-pdfs/FRC-650-001.pdf` | 428302 | `6eac99a5c7b5359cfaf34aa68b02933be80711a364514840b8a06f8110cf665c` |
| `out/llms-full.txt` | 168440 | `db3436f98a6c6ef3fb56965b3586584bf6636bf8dd752a01592743580577850e` |

At this historical stage, all four exported AI files matched their generated counterparts. The page carried both exact versioned arXiv citations, the earlier archive/review state, the frozen figure and direct PDF download. The FRC 650 tag page and sitemap included the paper/series routes. The exported figure matched its frozen source. These historical export hashes describe the initial candidate, before its subsequent publication reconciliation.

## Historical release gates

At this historical stage, independent technical review and archive publication were separate release obligations. The publication reconciliation receipt records their later completion. Local verification does not authorize a push, PR, merge or deployment.
