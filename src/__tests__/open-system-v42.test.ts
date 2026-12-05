import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import renderMathInElement from 'katex/contrib/auto-render';
import { getBook, getBookChapters, parseFrontmatter } from '@/lib/content';
import { extractTocItems, renderMarkdown } from '@/lib/markdown';

// Audited source: servathadi/frc-program#37, commit ed8ecef70bfa26cc4f3f17d3cd4280e6cc3af1e1,
// books/current/The-Open-System-v42.md (1,137 lines / 32,829 words).
// Full source SHA-256: a6173762b1eabfb5a9e25590c8a7e3ffb833105007a438f44353f722969ddd59.
// These per-section pins allow only web presentation changes: headings/anchors,
// links, display-math delimiters and whitespace. Words, punctuation and TeX stay pinned.
const sections = [
  {
    "slug": "overture",
    "sha256": "c1e65b9bf553a4c830a3eb0e57a3fb40b6f0f78d44001bf734e75dfb418592b3"
  },
  {
    "slug": "chapter-1-against-closure",
    "sha256": "3fe2c9ecd56dcc00b10f8a89c35970ada98164312447f4002594e3d240dd4e0c"
  },
  {
    "slug": "chapter-2-the-two-stillnesses",
    "sha256": "9af3dc67b7d2d92a5d0206fce4ead0dd0e61b9d2d9d0836b341d376bf7786f3c"
  },
  {
    "slug": "chapter-3-being-is-flow",
    "sha256": "7e9661c585477b47d3a96b59e61a109f790f9bfa001ce3dcd42d7b147abe8954"
  },
  {
    "slug": "chapter-4-determinism-without-closure",
    "sha256": "2aa049a68ed3d12a5bb20aae74687e777c91fabec79b291936872e1b027a5a91"
  },
  {
    "slug": "chapter-5-crystal-flame-smoke",
    "sha256": "c308d31b842d88097c5fa488521964777f0d4cd0f92be886ac90d6c9ce9e3d35"
  },
  {
    "slug": "chapter-6-the-spiral",
    "sha256": "cd5b49878fd816e90eb1d3512109ef04d6e599469c9659f33c28d256d5cc10b8"
  },
  {
    "slug": "interlude-a-map-of-the-levels",
    "sha256": "cc862b5d5d4fe384bb393ec1680fd937ff83ed75fccb0b7c371c1fcb1670d007"
  },
  {
    "slug": "chapter-7-what-it-is-for-a-flow-to-think",
    "sha256": "4a9093ca5b1ef85ee66858d65721d58d7e613596fd7184b2ced1c3479ab12417"
  },
  {
    "slug": "chapter-8-minds-inside-minds",
    "sha256": "b826c07e3de9e19bea23a718fe7d6b9d05ef142c4a3838ddc2172cd6a2a834d8"
  },
  {
    "slug": "chapter-9-to-distinguish-is-to-create",
    "sha256": "979ef303c73af9f2c3e33eca671fd629b6373509e5088c9c4d62c1479f24603e"
  },
  {
    "slug": "chapter-10-the-company-of-the-flow",
    "sha256": "0e532cb67cf9bc15e6ef8c54d774608c4fb5f08083bba70bbfb95da42e3af9f5"
  },
  {
    "slug": "chapter-11-the-company-of-the-ground",
    "sha256": "f0e9587e8fa5f797e67480095d5b6ac2c0e92b6ee1f449ee248489229eb3d919"
  },
  {
    "slug": "chapter-12-the-ground-is",
    "sha256": "a7e2dc895c3aa35712f0805c9e3005145621d9c3b4eb5eb873b76a79b0888418"
  },
  {
    "slug": "chapter-13-what-would-defeat-the-open-system",
    "sha256": "e026beb6899b356b7fd85a8866922a155a7a63d90701d2c63e8c2ec7d0770be5"
  },
  {
    "slug": "appendix-the-empirical-wager",
    "sha256": "40e4990bca5f4cd179bea2e8a2737c2c98d9683333165bae0cce6a29ba186db5"
  },
  {
    "slug": "appendix-b-the-doubts",
    "sha256": "983a6928b410f917f2de317e00faa7850e3eb237abd03c06754f1021d0661f10"
  }
];
const bookDir = path.join(process.cwd(), 'content/en/books/the-open-system');
const chapterBase = '/en/books/the-open-system/chapter/';

function canonical(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s*\{#[^}]+\}/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*/g, '')
    .replace(/\\\[|\\\]|\$\$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('The Open System v42 book edition', () => {
  it.each(sections)('preserves audited wording and TeX in $slug', ({ slug, sha256 }) => {
    const { body, frontmatter } = parseFrontmatter(fs.readFileSync(path.join(bookDir, `${slug}.md`), 'utf8'));
    expect(frontmatter.version).toBe('v42');
    expect(createHash('sha256').update(canonical(body)).digest('hex')).toBe(sha256);
  });

  it('keeps all 17 routes in manuscript order, with the Interlude after Chapter 6 and A before B', () => {
    const book = getBook('en', 'the-open-system')!;
    expect(book.frontmatter.version).toBe('v42');
    expect(book.frontmatter.epistemicStatus).toBe('philosophical');
    expect(getBookChapters('en', 'the-open-system').map(c => c.filename)).toEqual(sections.map(s => `${s.slug}.md`));
  });

  it('renders every numbered doubt and the colophon as an addressable heading', () => {
    const appendix = getBookChapters('en', 'the-open-system').find(c => c.filename === 'appendix-b-the-doubts.md')!;
    const toc = extractTocItems(appendix.body);
    expect(toc.filter(t => t.level === 2).map(t => t.id)).toEqual([
      ...Array.from({ length: 13 }, (_, n) => `b-${n}`), 'a-note-on-this-book',
    ]);
    expect(toc.filter(t => t.level === 3)).toHaveLength(55);
    const html = renderMarkdown(appendix.body, 'en');
    for (const item of toc) expect(html).toContain(`id="${item.id}"`);
    expect(new Set(toc.map(t => t.id)).size).toBe(toc.length);
  });

  it('links every See Appendix B pointer to its numbered heading', () => {
    const chapters = getBookChapters('en', 'the-open-system');
    const appendix = chapters.find(c => c.filename === 'appendix-b-the-doubts.md')!;
    const ids = new Set(extractTocItems(appendix.body).map(t => t.id));
    let count = 0;
    for (const chapter of chapters) {
      const html = renderMarkdown(chapter.body, 'en');
      expect(chapter.body).not.toMatch(/See Appendix B\.\d+/);
      for (const match of html.matchAll(/href="([^"#]+)#(b-\d+)"/g)) {
        expect(match[1]).toBe(`${chapterBase}appendix-b-the-doubts`);
        expect(ids.has(match[2])).toBe(true);
        count++;
      }
    }
    expect(count).toBe(17);
  });

  it('renders all book math with the site KaTeX delimiters without parse errors', () => {
    let displayCount = 0;
    let formulaCount = 0;
    for (const chapter of getBookChapters('en', 'the-open-system')) {
      expect(chapter.body).not.toMatch(/\\\[|\\\]/);
      const root = document.createElement('div');
      root.innerHTML = renderMarkdown(chapter.body, 'en');
      renderMathInElement(root, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
        throwOnError: true,
        strict: false,
      });
      expect(root.querySelector('.katex-error')).toBeNull();
      expect(root.textContent).not.toMatch(/\$|\\\[|\\\]/);
      displayCount += root.querySelectorAll('.katex-display').length;
      formulaCount += root.querySelectorAll('.katex').length;
    }
    expect(displayCount).toBe(9);
    expect(formulaCount).toBe(55); // 9 display and 46 inline expressions in the audited source.
  });
});
