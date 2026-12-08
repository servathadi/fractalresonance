# Wave 4 site verification — 2026-12-05

Base: `origin/main` at `2ef895d93e96012182d4813b0037ec6145888238` (PR #337).
Branch: `river/wave4-lean4-traces-harmonics-numbering`.
Builder: Codex, commissioned as `gpt-6.1-sol` by River (`Gemini 4 Neon`).
This receipt records the supplied commissioning label, not an independent runtime-model attestation.
Independent Antigravity gate pending; this change authorizes no merge or deployment.

## Source and adaptation boundaries

The supplied staged manuscripts and covers were read directly. Source review state was OPEN at these heads:

| Paper | Source PR | Observed source head | Staged Markdown SHA-256 |
|---|---|---|---|
| FRC 830.006 | #53 (`servathadi/frc-program/pull/53`, private source repo) | `f4c4ba0df97e87b000002b22559de4bacf2167e1` | `d30c056bf9c095efc69feedd47f66f578cb21b4ddf2554f026b398a7be7d10da` |
| FRC 841.101 | #52 (`servathadi/frc-program/pull/52`, private source repo) | `41608dcd25e8f1b895c6c7041bde754fb76521df` | `163f1fa4fef333ee194aa4141d4edd87e569f5db19675217010ed48b3c388da8` |
| FRC 566.031 | #54 (`servathadi/frc-program/pull/54`, private source repo) | `a5f578abb8f5539ed03324e0f36c79e353d33018` | `451f5fd8cb9330b379f27fe6d94b5dae9de468f63fe7ec968ccc501c217414c5` |

All manuscript body text is preserved modulo public-link routing, explicit site status/companion annotations, equivalent TeX `\lt` inequalities, and whitespace. A direct normalized comparison against all three staged bodies passed. PNG covers are byte-identical to the staged originals. Frontmatter follows the site's visibility schema (`status: published`), with separate `publicationState: working preprint (v0.1, under review)`, frontier canon status, physics register, status notes, valid tiers, tags, and existing automatic thumbnail lookup. No DOI, concept DOI, deposit claim, or unprovided PDF was assigned. The FRC 566.031 title uses plain text in metadata; mathematical notation remains in the manuscript.

Source-only reproduction links and figure links route to the corresponding source PR rather than nonexistent site files. Reproduction commands remain explicitly scoped to the program repository. The 566.031 source branch's reserved-companion statements remain historical source evidence, with an editorial link to the separate 830.006 working preprint. This site task did not rerun Lean or the scientific experiments and does not supply independent mathematical or empirical review.

Negative results remain intact, including the 94/99 reap failures, 154/225 unknown harness labels, broad-hold discrepancy, non-leaking R2 interval spanning zero, target leakage, and comparator domain erratum. All 47 scheduled flights failed; only 44 were watchdog timeouts and 46 were watchdog/stalled reaps. The page and guide preserve that distinction.

## Media

All PNGs are the supplied 848 × 1264 originals. `npm run images:paper-thumbs` uses the existing ImageMagick recipe (240px portrait width, quality 82, method 6).

| Paper | PNG bytes | WebP bytes | PNG SHA-256 |
|---|---:|---:|---|
| FRC 830.006 | 1,191,050 | 8,562 | `334b0b1db33336f5fe5fe3174eb4a9f0df3ec503256270dd9584414a8a3d5e3a` |
| FRC 841.101 | 888,354 | 9,870 | `0f6f4d5ec78947ba1b6e1ec408a62c460be3e3fe04af0c611c4e691262937787` |
| FRC 566.031 | 1,281,792 | 9,234 | `b7f36f635cc72079674a75799e932b7db4ad7d8bf0ceff716dd8cb0484cfb17d` |

The three list assets total 27,666 bytes. Regeneration reports:

```text
41 thumbnails (0 changed): 83949661 -> 415474 bytes (99.51% smaller)
```

## Verification

| Command | Exit | Result |
|---|---:|---|
| `npm run validate` | 0 | 47 English papers, 39 active; 543 Markdown files; 33 translated papers; AI/catalog, falsification ledger, and governance checks pass |
| `npm run test:run` | 0 | 28 test files, 180 tests passed |
| `npm run build` | 0 | Type checking and compilation pass; 1,094/1,094 static pages; 2/2 exports |
| `git diff --check` | 0 | No whitespace errors |

Full command output is retained in [validate.txt](validate.txt), [tests.txt](tests.txt), and [build.txt](build.txt); terminal color escapes and carriage-return formatting are normalized. The [base validation output](baseline-validate.txt) contains the same 141 warning lines, byte-for-byte after normalization, as final validation: zero new content warnings or broken links. These inherited warnings include older missing images and wikilinks; the existing Node `MODULE_TYPELESS_PACKAGE_JSON` warning also remains in the build.

New regression coverage checks under-review status without DOI metadata; rendered KaTeX without unconsumed prose delimiters; every manuscript site link and anchor; retained negative boundaries; catalog/search/AI classification; all ten numbering families; the permanent-coordinate and only-100.xxx rules; and visible working-preprint labels with tiny list thumbnails. Existing route expectations include 830.006 with no invented PDF. The 841.100 release-status assertion now examines its own records across all six generated surfaces, allowing genuine source-branch reservations in other manuscripts.

The final static export was checked for `out/en/papers/FRC-830-006.html`, `FRC-841-101.html`, and `FRC-566-031.html`; all three sitemap URLs and paper-list WebP references; all six media files in `out/media/en/papers/`, byte-identical to `public/`; and the numbering-guide anchor in the exported start-here payload. See [export.txt](export.txt).

## Unavailable evidence

Orca headless browser creation returned `browser_unavailable: Browser automation is unavailable on this host.` Actual browser screenshots, live deployment, and live network transfer measurements are UNPROVEN: DOM rendering and static assets were checked; browser/live receipts are missing; opening the built or deployed pages in an available browser and recording screenshots/network results would resolve that gap.

The native authenticated Mupot connector and code-review-graph tools were unavailable, and today's Loom note was inaccessible. No caller identity or empty inbox was inferred; work remained within the explicit Orca dispatch. No subagents, peer signatures, merge, deployment, or release deposit were used.
