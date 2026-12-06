# Public program records

`public/changelog.json` and `public/roadmap.json` are the source records for the
language-prefixed Changelog and Roadmap pages. Research records remain in English;
all four language routes export the same source-backed content and explicitly
identify that language. The controls filter individual changes or milestones,
retaining date or pillar context. All records render into static HTML before
client hydration.

Add a dated changelog milestone only with a public primary source: a merged PR,
commit, or publication record. A milestone date can group a release wave; it must
not imply that every included artifact shipped that day. Keep source checks,
simulations, observations, publication status, and physical claims distinct.

The roadmap has four pillars and four allowed statuses. `Verified / Shipped`
describes the named artifact within its stated scope. `Active Next` is planned
work without promised dates. `Open Physical Gate` retains missing evidence;
`Closed Negative` retains the tested claim's outcome and scope boundary.

The falsification ledger is generated separately from
`scripts/generate-falsification-ledger.mjs`. Edit that source and run
`npm run build:falsifications`; do not edit only the generated JSON. Preserve
prior entries, version identities, exact metrics, and scope limits.

Run `npm run validate`, `npm run test:run`, and `npm run build` before review.
Validation checks program-record structure, enum values, reverse chronology,
unique IDs, safe link protocols, on-site destinations, and ledger anchors.
AI entrypoint changes belong in `scripts/generate-ai-entrypoints.mjs`, followed
by `npm run build:ai-entrypoints`. The sitemap includes both web and JSON routes.
