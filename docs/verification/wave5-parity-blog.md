# Wave 5 parity and December 2026 Program Update

Verified on 2026-12-05 for item #286. Base: `origin/main` at
`876a75dd5bd71ba93c7fa27626b31ba3bd8425e3` (merged site PR #339).
Branch: `river/wave5-parity-787-101-and-blog`.

## Source parity

All six staged inputs were independently downloaded from
`servathadi/frc-program/main` through GitHub and compared byte-for-byte with
the staged manuscripts. All six comparisons passed. Their site bodies preserve
the source content, with only site-link normalization, pinned repository evidence
links, and an added provenance notice. These normalized body comparisons passed.

| Coordinate | Current working version | Source PR / merge | Preserved prior record / PDF |
|---|---|---|---|
| 100.003 | v3.4 | #55 / `1b2f06de` | v3.3 / `10.5281/zenodo.21298162` |
| 100.005 | v2.4 | #55 / `1b2f06de` | v2.3 / `10.5281/zenodo.21298168` |
| 100.007 | v3.4 | #57 / `bea6dfc6` | v3.3 / `10.5281/zenodo.21298171` |
| 100.008 | v2.3 | #57 / `bea6dfc6` | v2.2 / `10.5281/zenodo.21298174` |
| 100.009 | v2.7 | #57 / `bea6dfc6` | v2.6 / `10.5281/zenodo.21298177` |
| 787.101 | v0.1 | #58 / `cd0bed48` | No manuscript DOI or PDF |

The five working revisions have no new record DOIs. Prior record DOIs remain
in the existing `priorVersionDoi` field and concept DOIs are unchanged; the
current-version `doi` field is absent so citation metadata cannot misattribute
the earlier deposit to the new text. The optional `pdfVersion` field labels each
retained PDF in the page, catalog, and agent JSON. All five existing PDFs, covers,
and thumbnails were compared with base Git blobs and are unchanged.

Nine existing translated papers (100.003, 100.005, 100.007 in es/fa/fr) have
canonical metadata parity and explicit lagging-translation notices. Their
historical translated bodies remain intact. No translated 100.008 or 100.009
files existed, and none were fabricated.

The 787.101 cover is byte-identical to the supplied poster. SHA-256:
`00fd06973d59fd3cc22b900bd3bb340ec345841b70497ebfcc6e42b1cb2dca64`.
The existing `npm run images:paper-thumbs` script generated a **7,570-byte**
WebP, changing only the new thumbnail. G0–G6, exact-mimic non-identifiability,
and the Test Idea / Structural Analogy status remain in the manuscript.

Source merges for 830.006 (#53 / `175c5556`), 841.101 (#52 / `99bfc5fd`),
and 566.031 (#54 / `46866344`) were verified through GitHub. Page annotations
and start-here now distinguish completed independent cross-family Antigravity
source review from human peer review, deposit, and empirical validation.
All remain v0.1 working preprints with no Zenodo DOI.

The Model A falsification entry now reports the exact Fokker–Planck correction
while retaining the prior stochastic values and the original v2.3 DOI as
historical evidence. The entry's disposition remains CONTRADICTED at its
declared model and normalization. The remaining Wave-2-queued wording in the
standalone stance's model behavior rule was corrected to the five live records.

## Program Update and discovery

The post is published in the CMS at
`/en/blog/2026-12-05-lean4-live-traces-open-system-v42`, visible to the normal
site perspective, and indexable. The article links the four milestone classes,
all five exact Wave 2 DOI records, the numbering guide, the living-core changes,
the harmonics erratum and null control, and the scoped turbulence proposal.

The header and footer already linked to `/en/blog`. Start-here now also links
the dated dispatch and the stream. Catalog, all search indexes, AI entrypoints,
the falsification ledger, RSS, Atom, and sitemap were regenerated. RSS/Atom
and sitemap are build outputs rather than committed XML copies.

## Verification receipts

- `npm run validate`: **exit 0**. 545 Markdown files scanned; 33 translated
  papers pass parity and DOI hygiene; 48 published English papers, 40 active;
  10 falsification entries; governance and AI-entrypoint synchronization pass.
- Validation warning comparison against an extracted base corpus:
  **141 existing warnings, 141 head warnings, zero new warnings**. These are
  existing missing-image and wikilink findings in historical content.
- `npm run test:run`: **exit 0; 193 tests passed in 29 files**. The final run
  includes the actual client Markdown renderer/sanitizer for the dispatch,
  KaTeX checks for all six manuscripts, prior DOI/PDF distinctions,
  RSS/Atom responses, indexing metadata, and sitemap inclusion. The combined
  corpus-wide feed/sitemap test has a scoped 60-second timeout for this host.
- `npm run build`: **exit 0; 1,102 static routes generated**. Its existing Node
  `MODULE_TYPELESS_PACKAGE_JSON` warning comes from the unchanged search-index
  generator and package module configuration; no new build warning was added.
- Export inspection passed for the blog listing, post indexing metadata,
  five exact DOI links, all local article links, valid RSS/Atom XML, sitemap
  inclusion, five prior-version PDF labels, and the scoped turbulence page.
  The existing client-rendered body was checked both through its exported
  Next Flight payload and by mounting the real Markdown component in jsdom.
- **Zero local home-path leaks across 2,267 exported text files**, including
  HTML, Next payload text, XML, JSON, scripts, styles, and Markdown.
- `git diff --check`: **exit 0**.

## Limits and remaining gate

Actual browser layout and network rendering are **UNPROVEN**: Orca returned
`browser_unavailable` on this host. Export inspection and hydrated DOM tests
passed; an enabled Orca browser loading the built pages, with screenshots and
console/network checks, would resolve the remaining visual evidence gap.

This site task did not rerun the upstream Lean compiler or scientific
experiments; their claims are attributed to the pinned manuscripts and source
verification records. Native Mupot caller identity and inbox context were
inaccessible because no connector was exposed in this worker session.

No merge or production deployment is part of this change. The post's published
CMS status becomes production-visible only after River's independent
Antigravity gate and the separately authorized merge/deploy.
