# FRC 650.005 v0.1 site carrier

Date: 2027-01-01. Base: the FRC 830.301 program-record update (#358).

The English page follows the FRC 650.002 / 650.004 carrier conventions. No
translation is invented; changelog, roadmap and falsification views in `en`,
`es`, `fa` and `fr` use the canonical English records. No alphaXiv mirror is
declared for this paper.

## Merge gate

The carrier states publication under version DOI 10.5281/zenodo.25875411
(concept DOI 10.5281/zenodo.25875410). When the carrier was built, the Zenodo
record API for 25875411 returned HTTP 404. Do not merge until it returns HTTP
200 and the published PDF matches the hash below. Independent site review is
also required before merge.

## Source fidelity

Carrier adaptations to the frozen manuscript are confined to frontmatter, the
release/disclosure header, image routes, and the two figure captions, which are
moved verbatim from image alt text to visible paragraphs (the pandoc width
attributes are dropped). All other body text is unchanged.

## Immutable assets (SHA-256)

| Asset | SHA-256 |
|---|---|
| `paper-pdfs/FRC-650-005.pdf` | `d58f73c43f73989ce20f6ec5bde6c5894611136392d24bd5b05f88370d1edd86` |
| `FRC-650-005/cover.png` | `9d322eec6b0c090157eff829f9db0d9bb8e5ca42473d14f2a6736712144d1ded` |
| `FRC-650-005/cover-thumb.webp` | `b88679b53d027982e9ea9e6704e3210a9e9a12813a5ca4c55d87c33343e8853b` |
| `FRC-650-005/fig1_escaping_cloud_separation.svg` | `0dcfc1f36cf26effe8852912280aaf54a50df031a962f9bbf5b01e0338b820c8` |
| `FRC-650-005/fig2_horizon_noncommutativity.svg` | `2c8a0bf09034dd5babda8153b81220c2e8f01618451d6a0ce4af1a3c2e00efa5` |

The code archive, axiom report and results file are deposited with the paper and
are not re-hosted on the site.

## Program records

Two ledger entries (22 total) record the closed-box purity loss and the
conditional uniform-truncation loss. The roadmap records 650.005 under Verified /
Shipped; 650.003 and 650.006 remain planned. The `llms.txt` head-window test
grows by one line for the new per-paper license declaration.
