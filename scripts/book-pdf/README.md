# The Open System v42 PDF

The canonical source is `content/en/books/the-open-system/*.md`, in the exact
`chapterOrder` from its index (17 sections; all 55 Appendix B objections).
The existing source-pinned v42 tests continue to protect manuscript wording and TeX.

## Rebuild

Install Python 3, **Pandoc 3.7.0.2**, **Typst 0.15.1**, and Poppler utilities
(`pdftotext`, `pdfinfo`). No Python packages are needed. Then, from the repo root:

```sh
TMPDIR=/mnt/HC_Volume_104325311/tmp-river-book-pdfs \
TYPST=/path/to/typst python3 scripts/build-book-pdf.py
node scripts/verify-book-pdf.mjs
```

On another machine, use its scratch directory for `TMPDIR`. Download Typst from
its [official release](https://github.com/typst/typst/releases/tag/v0.15.1).
The builder uses only Typst's bundled Libertinus Serif and New Computer Modern
Math fonts (`--ignore-system-fonts`); it fetches no fonts, packages or assets.
It fixes the creation timestamp to 2026-12-07 00:00:00 UTC. Identical inputs and
these pinned versions produce identical PDF bytes. Temporary AST/typesetting/PDF
files go in `TMPDIR` and are removed; only the verified PDF is retained in `public/`.

The 6 × 9-inch page size follows v41 and the v3.13 companion. The new edition has
a serif title page, colophon and register notice, linked contents with page numbers,
PDF bookmarks, clickable internal Appendix B pointers, running headers, and folios.
Pandoc translates 55 math expressions (9 display, 46 inline). Legacy TeX `\rm`
and grouped `\over` are normalized to equivalent `\mathrm` and `\frac` in the
temporary AST only. Typesetting warnings fail the build. The source Markdown is
never edited by this pipeline.

The verifier extracts text with Poppler, checks all section titles and every
section's prose words in order, all 55 objection headings, the required disclosures,
zero PUA/replacement characters and raw markup, clean metadata, and no unfinished
frontmatter/header wording. Mathematical expression translation is checked during
typesetting; prose-word verification excludes TeX. It does not certify scientific
claims or substitute for independent visual review.

`npm run test:run` runs the PDF verifier and validates `catalog.json` against the
published JSON Schema using Ajv. CI installs Poppler but consumes the committed PDF;
the website build does not require Pandoc/Typst or regenerate the book.

## Provenance and publication boundary

Author: Hadi Servat, ORCID 0009-0004-7412-5129. Builder: Codex model **gpt-6.1-sol**,
read from the current harness `turn_context` for this worktree. Coordinator:
**River on Antigravity, Gemini 4 Carbon (High)**, as supplied by the dispatch.
The required colophon uses the display spelling “Gemini 4 Carbon High” and records
the supplied coordinator spelling separately. AI-assisted typesetting is under
author stewardship; the original manuscript's drafting disclosure is also retained.

The v41 and companion PDFs are moved without byte changes. Legacy `/books/*.pdf`
redirects precede the book-page wildcard, while current generated links point
directly to `/book-pdfs/`. Covers stay under `/media/`. The public roadmap/changelog
JSON is the source for all four language routes; no translated completion claim is
invented. Repository/artifact completion does not prove production deployment or
live HTTP success; River's independent gate precedes merge/deployment.

Artifact receipt (2026-12-07): **78 pages, 535,720 bytes**, SHA-256
`6d330c10b3d379f8ec78546cc2818131aa61e69047ab6813e73ee791c3e746b8`.
Two clean builds produced identical bytes. Extraction verified all 17 sections,
55 objections and 32,461 prose words, with 0 PUA and 0 replacement characters.
The title page, colophon, Appendix A equations and closing Appendix B page were
also inspected as rasterized pages. This is bounded visual evidence, not an
independent review of every page.
