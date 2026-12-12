# FRC 830.301 v0.1 site carrier

Date: 2026-12-12. Base: `origin/main` at
`f837c239e02165f7ca5dcb5c2458d73f6487816a`.

This change adds `/en/papers/FRC-830-301` using the same content, PDF,
portrait-cover, thumbnail, research-map and generated-discovery conventions as
FRC 830.006 and FRC 650.001. It adds no translation or scientific claim.

## Publication and source

The public [Zenodo record](https://zenodo.org/records/25137558) and its API were
checked on 2026-12-12. The API reports `submitted: true`, `state: done`, version
`0.1`, publication date `2026-12-12`, license `cc-by-4.0`, and community `frc`.
Version DOI: `10.5281/zenodo.25137558`; concept DOI:
`10.5281/zenodo.25137557`. Downloads of the published PDF and cover match the
hashes below. The Lean source directories resolve through the GitHub API at
[`be0ea52ef1d460e9ed8588e5ebf54f4c18c29640`](https://github.com/servathadi/frc-program/tree/be0ea52ef1d460e9ed8588e5ebf54f4c18c29640).

The frozen manuscript's title, abstract and complete `aiDisclosure` are copied
exactly. The scientific body is unchanged except for four hyperlink targets:
two repository documents now link to the pinned source revision, and two paper
references use site routes. Reversing those four URL substitutions gives the
frozen body SHA-256
`6534b44e61199ff95db28e9eb4a604f6bb2ef319be84ad9ff0aa55bf91dd81f0`.

Site metadata and an added publication header record the subsequent Zenodo
publication. The frozen source bundle and PDF retain their historical
pre-publication metadata; neither is rewritten. The manuscript's predecessor
AI-review receipt remains scoped to that predecessor. Human mathematical peer
review, physical reciprocity, general-q distribution formalization, general
Shearer formalization and the tensor obstruction are not promoted.

## Immutable files

| Site file | Bytes | SHA-256 |
|---|---:|---|
| `public/paper-pdfs/FRC-830-301.pdf` | 230027 | `b6ccc5bf887ba5ea9679995be4a8f4fb8790367e6861cdc20b3f5ce9905a2dde` |
| `public/media/en/papers/FRC-830-301/cover.png` | 172629 | `5cb9b7dfff39e3e77446dbaa9eb944516130c692d7a2950ea9a98a0cf100d557` |
| `public/media/en/papers/FRC-830-301/cover-thumb.webp` | 9082 | `9381cf8876fa7d31c9aca313bbbfef25af79341e78f2cbf69fb9841cf4f739f5` |

The official PNG is 1200×1800. The source bundle supplies the official
240×360 derivative as `cover-thumb.webp`, rather than the task's anticipated
`FRC-830-301-cover.webp` filename. It is copied unchanged to the site's standard
thumbnail path; no replacement image or re-encoding is introduced. Paper/PDF:
CC-BY-4.0; Lean 4/Python: MIT. Both licenses remain explicit on the paper, with
the paper license also propagated into generated AI records.

## Validation

`npm ci` completed successfully. The full-suite rerun updates the published
corpus inventory from 527 to 528 documents; the original count assertion caught
the added paper before the math comparison ran. Existing assertions and cases
are retained.

| Command / check | Result |
|---|---|
| `npm run build` | Exit 0; lint/type checks, 1132/1132 static pages, 2/2 exports |
| `npm run validate` (after final build) | Exit 0; 92 content items; 550 Markdown files scanned; 33 translated papers; 51 published English papers / 43 active; content, translations, generated AI parity, governance and program records pass |
| `npm run governance:check` | Exit 0 |
| `CI=1 npm run test:run -- --maxWorkers=1 --pool=threads --testTimeout=30000` | Exit 0; 44/44 test files; 396/396 tests; none skipped; 187.16 seconds |
| Complete corpus math comparison | 528/528 documents match; 7764 formulas; 0 parity regressions; 21 existing reference error expressions elsewhere in the corpus |
| Exported new paper | 137 rendered formulas, 0 math errors; every local anchor target exists in the export |
| Exported paper assets | All three hashes match the immutable-file table |
| Sitemap and exported AI files | New route present; all four AI exports match generated public files byte for byte |
| Frozen source comparison | Title, abstract and full AI disclosure exactly match; scientific body matches after four URL target normalizations |
| `git diff --check` | Pass |

The content validator retains 141 warnings, with none for the new paper. Build
output retains module-type and existing KaTeX character-metric warnings.

The optional legacy `npm run validate:old` checker exits 1 with **238 broken
wikilinks**. Running the same script against an isolated export of the base
commit also exits 1 with **238 broken wikilinks**, and the sorted error lines
are identical. None references FRC 830.301. This check is not part of the
repository's CI validation command; its existing failures are retained and
reported.

The PR requires independent site review and CI. This receipt records local
checks and published source evidence; it does not assert a site merge,
deployment or production availability.
