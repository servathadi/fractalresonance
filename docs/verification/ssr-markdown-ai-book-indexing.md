# Static Markdown and book distribution: R2 verification

Date: 2026-12-11. Item: 478. Builder runtime model: `gpt-6.1-sol`, verified from the execution's runtime context.

Base: `2b1090be93f28f0a77b149ba369fe69fe3c8d8c6`. R1 audited head: `03b09a772e3131612c6863962ae63de15493869d`. Branch: `river/ssr-markdown-ai-book-indexing`. The R2 revision identifier accompanies this receipt in the completion record; it cannot be embedded recursively in its own commit. Independent R2 review remains pending. No push, pull request, merge or deployment is included.

## Corrections

The original SSR correction populated prose during rendering, but detected math inside a sanitizer callback that could receive only part of a text node. Entity decoding split expressions containing `<`, `>` or `&`. The renderer now sanitizes with the unchanged tag/attribute policy, then parses that safe HTML and coalesces adjacent text callbacks before detecting math. It copies only sanitized tag bytes, escapes decoded plain text, preserves literal `pre`/`code`, and inserts KaTeX output with `trust: false`.

Protected TeX is also escaped when Markdown becomes HTML. Without this boundary escaping, expressions such as `$0<r(1)<1$` could be interpreted as HTML before either math renderer saw them. This changes no manuscript words or TeX. The parser dependency is explicitly declared at the same `htmlparser2` version 8.0.2 already used by the sanitizer; no dependency was upgraded.

The unnecessary `trailingSlash: true` setting is removed. Verification uses the standard flat `.html` export layout and checks actual exported canonical, Open Graph and language-alternate URLs. The established slashless URL convention, sitemap, JSON-LD and AI links remain aligned in the export.

Per-chapter Markdown now omits the redundant source H1 when it repeats the generated title. All 31 chapter exports contain exactly one H1; the remaining prose and full-book exports retain the source content. The two full books, two argument maps, 55 objection links, PDF aliases and discovery metadata remain under the deterministic generation/drift contract.

## Complete corpus math parity

`src/__tests__/corpus-math-parity.test.tsx` enumerates every public content type in every locale, including archived books and all chapters. It compares the real component's `renderToString` formula/error counts with the previous DOM auto-render path, using the same Markdown input and delimiter policy. It asserts the exact inventory size and pins the independently identified high-risk examples.

- Documents: **527 checked, 527 exact formula/error-count matches, zero regressions**.
- Formulas: **7,627 on each path**.
- Error expressions: **21 on each path**, preserving existing source-level TeX errors rather than claiming a zero-error corpus.
- Locale inventory: English 212; Spanish 105; Persian 105; French 105.
- Type inventory: papers 80; articles 36; blog posts 15; topics 56; people 12; book landing bodies 10; concepts 36; book chapters 282.

The failing-first run reproduced **42 mismatches among 527 documents**, with a reference total of 7,608 formulas. Coalescing repaired the entity losses; the full check then exposed two documents with raw TeX being interpreted as HTML. Escaping protected math corrected those boundaries. The corrected input gives both the reference and SSR paths 7,627 formulas. This input correction is explicit; the receipt does not present the historical reference total as unchanged.

| Pinned example | SSR formulas | Auto-render formulas |
| --- | ---: | ---: |
| `en/papers/FRC-841-100` | 544 | 544 |
| `en/papers/FRC-830-005` | 466 | 466 |
| `en/papers/FRC-100-006` | 600 | 600 |
| `en/papers/FRC-100-000` | 58 | 58 |
| `es/papers/FRC-566-001` | 74 | 74 |
| `fa/papers/FRC-566-001` | 74 | 74 |
| `fr/papers/FRC-566-001` | 74 | 74 |

These seven counts were also asserted directly in the final flat HTML exports after removing every script/style element; all seven matched exactly.

Focused tests additionally cover named/numeric entities, aligned ampersands, script/attribute/URL injection, untrusted TeX HTML commands, code literals, void elements, prop updates and hydration. The prose/mathematical-tree/normalized visual-markup comparison remains a narrower regression test; it is not represented as full-corpus visual coverage.

## Final commands and export checks

- `npm run validate`: exit 0, including 16 ledger entries and deterministic book/AI drift checks; 141 existing content warnings.
- `CI=1 npm test -- --run`: exit 0; **42 files, 295 tests passed**.
- `npm run build`: exit 0; 1,128 generation entries, **1,116 HTML exports**. Font-metric warnings remain visible; the full-corpus error-count contract is reported above.
- `node scripts/verify-ssr-book-indexing.mjs`: exit 0; **908 unique sitemap URLs**, **282/282 chapter routes**, **35 Markdown files**, **33 exact Markdown twins**, **133 byte-identical protected assets**, and **zero machine-local paths in 2,362 text outputs and modified/added source files**.

The exported-head scan checks every declared canonical, `og:url` and language alternate for a trailing slash: **zero failures**, including **1,016 canonical-bearing pages** and **2,407 language links**. Of 900 exported HTML pages referenced by the sitemap, all **812 declared canonicals** and **411 declared Open Graph URLs** match their corresponding slashless sitemap URL exactly. All six required pages and all 33 current book/chapter pages require complete matching canonical and Open Graph declarations.

Existing gaps are reported separately: five sitemap URLs have no exported HTML page; 88 available sitemap pages declare no canonical and 489 declare no `og:url`. These absences predate R2; metadata-producing route files are unchanged. They are not counted as successful metadata declarations. The root redirect and two JSON sitemap resources have no HTML metadata contract.

Six catalog/search generation timestamps were excluded from the correction commit only after confirming that every other JSON value matched the audited parent.

Script/style elements are removed before measuring `.markdown-content`. HTML characters are parsed `innerHTML.length`; text characters are whitespace-collapsed `textContent.length`, including accessible math/TeX annotations. The six current counts equal R1's counts, with flat filenames restored. The original pre-SSR baseline was zero on all six pages.

| Export under `out/` | HTML characters | Text characters | Paragraphs | MathML |
| --- | ---: | ---: | ---: | ---: |
| `en/books/the-open-system/chapter/overture.html` | 8,882 | 8,680 | 25 | 0 |
| `en/books/the-open-system/chapter/chapter-1-against-closure.html` | 16,506 | 16,037 | 42 | 0 |
| `en/books/the-open-system.html` | 851 | 585 | 2 | 0 |
| `en/books/the-mind-in-the-coupling.html` | 497 | 395 | 2 | 0 |
| `en/papers/FRC-650-001.html` | 592,473 | 42,110 | 77 | 261 |
| `en/papers/FRC-566-001.html` | 98,508 | 8,156 | 43 | 43 |

## Evidence limits

UNPROVEN: exhaustive screenshots and production-browser console capture across every route and viewport. The full-corpus check proves formula/error-count parity, while the focused tests prove the stated semantic, security and hydration cases. Browser screenshots and supported console capture on the served final export would close the remaining visual/runtime coverage gap.

The protected manuscript, PDF, cover and brand namespaces remain unchanged from the base. PR #352's program records and non-book AI digest content are preserved. Appendix B retains its authored explicit-anchor syntax; the argument map's 55 objection links target canonical HTML anchors. Portability of that source syntax across every Markdown renderer is unchanged.
