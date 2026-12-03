# Paper list thumbnails

Paper lists use committed sibling images named `cover-thumb.webp`,
`summary-thumb.webp`, or `<custom-cover-name>-thumb.webp`. The server checks
for the thumbnail during static export and falls back to the original cover
when it is absent. Detail pages and OG metadata keep the original image.
Translated lists inherit the English cover and thumbnail unless they have
their own cover.

After adding or updating a cover, install ImageMagick 7 with WebP support and run:

```sh
npm ci
npm run images:paper-thumbs
```

The script scans English paper media directories and paper frontmatter in all
languages. It preserves aspect ratio, resizes portraits to 240 pixels wide
and landscape cards to 320 pixels wide (without upscaling), strips metadata,
and encodes WebP at quality 82. It never changes originals and only writes
thumbnails whose bytes changed. Commit the generated WebP files alongside the
cover. CI and production builds use those files without requiring ImageMagick;
tests enforce thumbnail coverage and a 60 KB maximum per asset.
