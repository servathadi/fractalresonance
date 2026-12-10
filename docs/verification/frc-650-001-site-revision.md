# FRC 650.001 v0.1 — revised candidate website staging

Historical pre-publication snapshot. Its former carrier states describe that dated stage, not current publication status; see [the publication reconciliation receipt](frc-650-001-site-publication.md). Original exact snapshots remain available in the preceding commits.

Date: 2026-12-10. Prior site commit: `9f3c55bbddaafb7cbe357050b501d25302905f62`.
Runtime model: `gpt-6.1-sol`, effort `high`, observed in the local runtime record.
The [initial staging receipt](frc-650-001-site.md) is retained as historical evidence.

## Updated frozen artifacts

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| Frozen PDF and `public/paper-pdfs/FRC-650-001.pdf` | 451174 | `98f2d989e80b50cf2bbdd527517f7a118637c1b311d40c1ffabe86021764d68d` |
| Frozen Figure 1 and `public/media/en/papers/FRC-650-001/summary.png` | 199639 | `c941dbb30b619a9082ba66fa1d65644b6f2583fa6dd35681dd00095e67bc35c8` |
| Generated `summary-thumb.webp` | 5024 | `f88dbe01a0105889e4b949513e33066f35ad5428d5b529a0622136c245efe5a2` |

The PDF has 10 pages. Source Markdown SHA-256: `8e20578dad3d402eb6ff5b5d64c7a5761d9e009aaa5085ca5097473ed95261a9`.
All three source files were checked against their frozen Git objects before copying; unrelated untracked source-workspace files were untouched.
Thumbnail regeneration changed only the revised paper's thumbnail among 44 thumbnails.

## Scientific and disclosure parity

- The abstract and summaries now report 558 evaluations: 550 grid evaluations plus eight size-reversal evaluations, with maximum stationary residual `5.68e-14`.
- Section 7 retains 24/24 negative sampled wedge contrasts at N=80 and both sign-reversal probes through N=240, 960 and 1920. N=240 is not asserted as a uniform reversal threshold for all 24 cells.
- Figure 1B and its caption retain the actual finite-size signs, purple deterministic wedge, circled probes and the distinction between deterministic guides and finite-size boundaries.
- The Eq. 49a normalization footnote retains the source's missing `1/(2π)` factor and this paper's retained normalization. Because the site renderer lacks Markdown footnotes, the reference is a superscript link to an anchored normalization note; its scientific text is unchanged.
- The Lean scope table starts with uncancelled Eq. 9 and explicitly states which coupling assumptions and cancellations the kernel checks, while preserving the unproved stochastic/locking correspondence limits.
- AI disclosure names River (Antigravity / Gemini 4 Neon), Codex (`gpt-6.1-sol`) and Claude (`claude-opus-5-5`). The revised manuscript asserts no final exact-candidate acceptance verdict.

The full manuscript uses the same carrier adaptations as the initial stage: website metadata and notice, public figure path, descriptive text for non-hosted companion links, omission of one execution-harness-specific sentence and equivalent `\lt` notation. The PDF remains byte-for-byte frozen.
At this historical stage the archive and discussion mirror did not yet provide publication receipts; subsequent live facts are recorded in the publication reconciliation receipt. Physics remains Coherence.

## Verification

Verification uses the assigned `TMPDIR` and the previously documented serial test runner budgets; this revision changes no test timeouts or assertions unrelated to the revised source.

| Command / check | Result |
|---|---|
| `npm run images:paper-thumbs` | Exit 0; 44 thumbnails, only this paper's thumbnail changed |
| Catalog, search and AI regeneration | Exit 0; `build:index`, `build:catalog` and `build:ai-entrypoints`; repeated AI generation is byte-identical |
| `npm run validate`, repeated after build | Exit 0; governance, program records, AI parity and 33 translated papers pass; 549 Markdown files scanned, 50 published English papers / 42 active |
| `CI=1 npm test -- --run --maxWorkers=1 --pool=threads --testTimeout=30000` | Exit 0; 35 files, 243 tests passed; duration 297.15 seconds |
| `NEXT_TELEMETRY_DISABLED=1 npm run build` | Exit 0; compilation and type checking passed; 1128/1128 static pages and 2/2 exports |
| Exact exported-payload client rendering probe | Exit 0; linked normalization reference/target survive the real component's sanitizer; current scientific/disclosure text is present; zero KaTeX errors |
| Complete source-body comparison and forbidden-string checks | Passed after the documented carrier adaptations |
| `git diff --check` | Passed |

Validation retains the same 141 legacy warnings in 33 unchanged files and introduces no new-paper warning. During static generation, Next.js automatically retried eight routes after 60-second timeouts; the normal build subsequently completed successfully without configuration or timeout changes. Its existing typeless-module warning is unchanged.

The manuscript body is client-rendered in this site. Export verification extracts the exact manuscript HTML payload from the built page, checks its linked normalization note, and mounts that payload through the actual client component in an isolated DOM probe. The probe source and log are archived under the assigned `TMPDIR`; its temporary test file was removed after passing, leaving the committed 243-test tree unchanged.

| Exported artifact | Bytes | SHA-256 |
|---|---:|---|
| `out/paper-pdfs/FRC-650-001.pdf` (10 pages) | 451174 | `98f2d989e80b50cf2bbdd527517f7a118637c1b311d40c1ffabe86021764d68d` |
| `out/llms-full.txt` | 168782 | `632c0cf9227c26898a1579ac6fe3fa819c06a1fb4152d75a795b34dc4fa8ef4f` |

At this historical stage, the four exported AI files and both images matched their generated/public counterparts. The page payload carried the revised PDF hash/size, both versioned arXiv citations, 558-evaluation total, 24/24 result, uncancelled Eq. 9 scope, Eq. 49a normalization note and exact Claude model disclosure. The obsolete 550-evaluations-total claim was absent. The later publication reconciliation updates the carrier's archive and discussion-mirror state.

## Release boundary

This historical change was local only. Its website verification did not establish archive publication or confer push, PR, merge or deployment authority. Later publication and technical-gate facts are recorded in the publication reconciliation receipt.
