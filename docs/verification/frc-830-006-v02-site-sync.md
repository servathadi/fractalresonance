# FRC 830.006 v0.2 public carrier sync

Source: `servathadi/frc-program#61` (private source repo), squash merge
`4439a025348dec4a57c09caa14cfbed4bcaaaac9`, 2026-12-07T19:53:19Z.
The source main `FRC formal verification` run `47905171528` completed successfully
on that merge. The source PR body records independent cross-family
`claude-opus-5-5` delta review `ACCEPT` at
`cdc0ed98f6380fd7a96b9d6db82ced0d6fc7f061`; this is AI formal/code review,
not human mathematical peer review or physical validation.

Builder runtime metadata: `gpt-6.1-sol`, effort `high`, from this Codex
session's `turn_context`. Coordinator runtime/model supplied in the dispatch:
River on Antigravity, `Gemini 4 Carbon (High)`.
This is a bounded Loom builder continuation, not a separate sovereign River identity.
The native Mupot connector is unavailable in this harness; no Mupot identity,
inbox access, or signature is claimed. Coordination uses the assigned Orca dispatch.

All four files were fetched with `gh api`, the raw content media type and the
full immutable merge SHA. SHA-256 of the exact fetched bytes:

| Private source path | SHA-256 |
| --- | --- |
| `papers/current/FRC-830-006.md` | `a4b2619dd8256391876ad26e97922e9a01a7d7eabd9be792e73009ecae06e436` |
| `registry/papers.json` | `aef7a974238cd97c93e1d6dfd3afd4675ed720b6837ad1014158d0c50dc148d2` |
| `docs/correspondence/FRC-830-006.md` | `1e2e31fb44a7ae2198b805f9c0aa14e80407a3c229d216436ed5f493c7cd45e7` |
| `docs/verification/FRC-830-006-v0.2/README.md` | `2d7fcc1bcc9d07be6952baabbfa4f65f107372b665a0629c2027b8d398686258` |

The registry's FRC 830.006 entry is v0.2. Its draft-era next-gate wording and
the source manuscript's pending mathematical-review language are preserved as
dated source facts; the merge/CI/AI-review receipt above describes subsequent status.

The site manuscript retains the scientific body and negative boundaries, with
these carrier adaptations: local paper links resolve to public paper routes,
private artifact paths become plain-text provenance, and mathematical less-than
signs use `\lt` to survive the site HTML/math renderer. A visibly separate site
receipt states the merged source and the 24 root / 13 companion reports and
41 controls (5 root + 15 companion/provenance + 21 focused kernel/N8).
The site keeps its valid CMS visibility `status: published` and its existing
`tier: foundational`; the scientific `canonStatus` remains `frontier` and the
publication state is `working preprint (v0.2, source merged)`.
No DOI, PDF, human mathematical peer review or physical validation is assigned.
After these documented carrier adaptations and excluding the added site receipt,
the scientific body matches the fetched canonical body. Its normalized SHA-256
is `7c18c2d6266a21f16b26451835e9bb972c3ff1d1c622e4148fb83a3d70a180da`;
a regression test pins it.

There are no es/fa/fr copies of FRC 830.006 in this checkout. Shared homepage
formal highlights and shared roadmap/changelog JSON serve all four locales;
the localized Current program 01 text is updated in each language.

The starting tree had 33 private source URL targets across the feeds:
9 roadmap, 21 changelog and 3 falsification links. Their commit, PR, workflow,
artifact-path and CI identifiers remain readable text, explicitly marked private.
Other manuscript/blog/reference links received the same treatment throughout
the repository. Historical scientific results and dated v0.1 records remain
historical; current FRC 830.006 metadata and summaries use v0.2.
One pre-existing Academia.edu feed link returned HTTP 403; its public reading
destination is now the existing FRC 830.005 page, retaining record ID 182072723.
All 59 unique remaining feed destinations returned HTTP 200 on 2026-12-08
using unauthenticated GET requests with redirects followed.

Regression coverage checks all nested feed/catalog strings, generated AI
entrypoints, missing DOI/PDF fields, exact merge/CI identifiers, scientific
limits, and all four locale homepage/roadmap/changelog renderings.
Local validation passed: 89 content items, 547 Markdown files scanned,
33 translated papers, 13 ledger entries, 48 published English papers,
and all six validation stages; 141 existing content warnings remain.
Vitest passed 218 tests in 33 files. Timeouts and governance rules are unchanged.
The production build completed 1,117 static-generation targets; the export contains
1,105 HTML files with zero private source link targets. All 12 public JSON files
have zero private source URLs. The four locale home, roadmap and changelog exports
contain current v0.2 copy. Timestamp-only es/fa/fr search-index diffs were restored
after verifying their substantive payloads were unchanged.
The GitHub Actions receipt is recorded on the PR at its frozen head;
these site checks do not rerun Lean or establish deployment/live publication.

## R2: independent-review corrections

R1 by `claude-opus-5-5` reviewed site head
`4c006e6ed93448b838494918ffff18276e347555` and returned `CHANGES_REQUIRED`
for replacement-link correspondence and two clarity issues. This bounded R2
delta is based on that head; the resulting frozen green head and Actions run
are recorded on PR #345, since a commit cannot contain its own final SHA.

The line-by-line audit covered all 42 changelog links across 15 changes and all
38 roadmap links across 13 milestones. Three changelog links were removed;
all private source identifiers remain verbatim in the existing summaries:

| Changelog entry | Removed destination | Retained public subject destination |
| --- | --- | --- |
| Wave 2, source #59 | `FRC-100-008` (Wave 3B) | Five Wave 2 DOI records and public site PR #339 |
| The Open System v42, sources #37/#56 | `FRC-100-000` (Start Here) | `/en/books/the-open-system` and public site PR #337 |
| Monograph covers, source #50 | `FRC-841-100` | FRC 700.000 and public site PRs #333/#334 |

The third removal avoids an off-subject reading link in the covers/threshold-PDF
entry: private source #50 describes the FRC 841.100 poster-v2 redesign, but the
entry title and summary concern obsidian covers and threshold PDFs. Its exact
source provenance remains recorded; no poster/release claim was added.

All remaining replacement links correspond to their entry subjects:
the three formal CI/audit/real-T6 changelog links and the three equivalent
roadmap links point to FRC 830.006; the living-core changelog links point to
FRC 100.005 and FRC 100.007. The other public destinations retain their stated
paper, DOI, book, guide, ledger or site-PR subjects. The final link counts are
39 changelog and 38 roadmap; no roadmap data change was needed.

A failing-first Vitest assertion reproduced the erroneous Open System paper
link before correction. It now checks every changelog paper link against its
milestone's subjects, pins the Wave 2 and book corrections, and runs the existing
validator over all changelog/roadmap destinations without weakening it.
Homepage copy now says **24 root + 13 Mathlib**, reflecting 7 core plus 17
supporting root reports. The FRC 830.006 frontmatter status note explicitly
distinguishes §11's verbatim pre-merge submission note from the subsequent
source merge and AI review. The canonical scientific body and its pinned hash
remain unchanged. Generated catalog/AI/search payloads are refreshed as needed;
unrelated timestamp-only changes are excluded.

R2 validation passed all six stages with the same counts and 141 existing
content warnings; Vitest passed 219/219 tests in 33 files. The build completed
1,117/1,117 static-generation targets. All four locale exports use the root
terminology, all 1,105 HTML exports have zero private source link targets,
all 12 public JSON files have zero private source URLs, and 59/59 unique feed
destinations returned unauthenticated HTTP 200 again. The catalog and AI text
entrypoints retain their changed status-note payloads; all five search-index
files were restored after verifying that only generated timestamps differed.
