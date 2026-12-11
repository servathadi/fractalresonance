# 2026 book chapter posters

Date: 2026-12-11. Item: 492. Branch: `river/book-chapter-posters-2026`.
Base: fetched `origin/main` at `1b853b2dcc72bf1fe8d468b036b151e2559b60a7`.
Runtime model: **`gpt-6.1-sol`**, verified from this execution's turn context; reasoning effort: high.
The frozen commit identifier accompanies this receipt in the completion record.

## Assets and integration

- Imported **31 exact JPEG posters**: 17 sections of *The Open System* and 14 of *The Mind in the Coupling*. Every copied JPEG matches both the source manifest's `poster.sha256` and its checksum-list entry; all are **832 × 1248**. The committed typed catalog pins every expected hash, public path, title, dimensions and descriptive alt text.
- Source manifest SHA-256: `1289a69feeda322dc909c49d30c382d2f37e6cb4e749b2fe551b03021eebebdb`.
- JPEG total: **20,259,724 bytes**. Full-dimension WebP companions: **3,002,372 bytes**, **85.18% smaller** in aggregate; largest: **162,738 bytes**. WebP encoding retains the 2:3 dimensions, uses quality 84 and method 6, and strips metadata.
- All 31 English routes render a centered, borderless gallery with a 400px responsive maximum, WebP picture source, original JPEG fallback and original JPEG download. Posters sit outside the unchanged `.markdown-content` container.
- Each chapter exports its exact canonical JPEG URL in Open Graph and Twitter metadata, with 832 × 1248 Open Graph dimensions, descriptive alt text and `summary_large_image`. All 31 Book `hasPart` entries expose the same chapter images. Translated, archived and unknown book/chapter keys are guarded.

## Verification

| Command | Exit | Result |
| --- | ---: | --- |
| `npm run validate` | 0 | Content, translation, book/AI export drift, governance and program checks passed; existing content warnings remain. |
| `CI=1 npm test -- --run` | 0 | Final post-build run: **43 files, 393 tests passed, zero skipped**; includes **98 poster tests**. |
| `npm run build` | 0 | Compilation and type checks passed; **1,128 generation entries, 1,116 HTML exports**. Existing font-metric warnings remain. |
| `node scripts/verify-ssr-book-indexing.mjs` | 0 | **31/31** exported poster pictures, JPEG social cards and chapter schema images; **31 JPEGs + 31 WebPs** byte-identical between `public/` and `out/`. |

The focused tests verify all 31 JPEG hashes/dimensions and WebP companions, real chapter route rendering, complete SSR Markdown HTML, metadata, local image targets, guarded routes, and hydration of every poster with its chapter prose without recoverable errors or console errors. The post-build test additionally parses Next's actual exported tags and Book JSON-LD.

The export audit covers **282 chapter routes**, **908 unique sitemap URLs**, **35 Markdown exports**, **33 Markdown twins**, **133 byte-identical protected exported assets** and **2,362 text outputs**. Every declared canonical, Open Graph URL and language alternate is slashless: **1,016 canonical-bearing pages** and **2,407 language links**; all **812** sitemap canonical declarations and **411** Open Graph declarations match their sitemap URLs.

The existing inventory remains unchanged: five sitemap targets lack exported HTML, 88 available sitemap pages lack a canonical declaration and 489 lack `og:url`, as previously recorded in [the SSR verification receipt](ssr-markdown-ai-book-indexing.md). These absences are not counted as successful metadata declarations.

All **764 existing files** snapshotted across content, media, book text, book PDFs and paper PDFs remain SHA-256 identical. Existing book covers, paper covers, PDFs, prose, dates and licenses are unchanged. Only the 62 new chapter image files enter the protected media namespace; the verifier permits those exact additions while continuing to reject changes to existing protected files. Six generated catalog/search files were restored after confirming their only changed JSON field was the generation timestamp.

Modified/added files contain **zero machine-local paths or internal tool names**; exported text contains **zero machine-local paths**. Existing source references in an unchanged paper remain unchanged in its exports.

Local commit only. Independent cross-family review remains pending before push, pull request, merge or deployment.
