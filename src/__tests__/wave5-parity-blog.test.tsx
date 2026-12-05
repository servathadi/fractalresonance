import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { render } from '@testing-library/react';
import renderMathInElement from 'katex/contrib/auto-render';
import { describe, expect, it, vi } from 'vitest';
import { getPaper, getBlogPost, getBlogPosts, isCurrentReadingContent } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
import { GET as rss } from '@/app/[lang]/feed.xml/route';
import { GET as atom } from '@/app/[lang]/atom.xml/route';
import { generateMetadata as blogMetadata } from '@/app/[lang]/blog/[id]/page';
import PaperPage from '@/app/[lang]/papers/[id]/page';
import { MarkdownContent } from '@/components/MarkdownContent';
import sitemap from '@/app/sitemap';

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/papers',
  useSearchParams: () => new URLSearchParams(),
}));

const root = process.cwd();
const postId = '2026-12-05-lean4-live-traces-open-system-v42';
const revisions = [
  ['FRC-100-003', 'v3.4', 'v3.3', '21298162'],
  ['FRC-100-005', 'v2.4', 'v2.3', '21298168'],
  ['FRC-100-007', 'v3.4', 'v3.3', '21298171'],
  ['FRC-100-008', 'v2.3', 'v2.2', '21298174'],
  ['FRC-100-009', 'v2.7', 'v2.6', '21298177'],
] as const;

describe('Wave 5 working revisions and program dispatch', () => {
  it.each(revisions)('distinguishes %s working text from its retained deposited DOI and PDF', async (id, version, prior, record) => {
    for (const lang of ['en', 'es', 'fa', 'fr']) {
      const paper = getPaper(lang, id);
      if (!paper) continue;
      const fm = paper.frontmatter;
      expect(fm.version).toBe(version);
      expect(fm.doi).toBeUndefined();
      expect(fm.priorVersionDoi).toBe(`10.5281/zenodo.${record}`);
      expect(fm.pdfVersion).toBe(prior);
      if (lang !== 'en') expect(fm.translationStatus).toBe('lags-canonical-english');
    }
    const html = renderToStaticMarkup(await PaperPage({ params: Promise.resolve({ lang: 'en', id }) }));
    expect(html).toContain(`${prior} · prior version`);
    expect(html).toContain(`href="https://doi.org/10.5281/zenodo.${record}"`);
    expect(html).toContain('Prior Version DOI');
    const ai = JSON.parse(fs.readFileSync(path.join(root, 'public/agent.json'), 'utf8'));
    const entry = ai.primary_route.find((item: { id: string }) => item.id === id);
    expect(entry.doi).toBeUndefined();
    expect(entry.prior_version_doi).toBe(`10.5281/zenodo.${record}`);
    expect(entry.pdf_version).toBe(prior);
  });

  it.each([...revisions.map(([id]) => id), 'FRC-787-101'])('renders %s with valid KaTeX and portable evidence links', (id) => {
    const paper = getPaper('en', id)!;
    const element = document.createElement('div');
    element.innerHTML = renderMarkdown(paper.body, 'en');
    renderMathInElement(element, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: true,
      strict: false,
    });
    expect(element.querySelector('.katex-error')).toBeNull();
    for (const anchor of element.querySelectorAll('a')) {
      const href = anchor.getAttribute('href')!;
      expect(href).toMatch(/^(https:\/\/|\/en\/|#)/);
      if (href.startsWith('/en/papers/')) expect(getPaper('en', href.split('/').pop()!.split('#')[0]), href).not.toBeNull();
    }
  });

  it('retains the exact Model A negative and the unvalidated turbulence identifiability boundary', () => {
    const negative = getPaper('en', 'FRC-100-005')!.body;
    for (const text of ['17.885932', '8.29', '0.0404014', '0.305504']) expect(negative).toContain(text);
    const idea = getPaper('en', 'FRC-787-101')!;
    expect(idea.frontmatter.epistemicStatus).toBe('Test Idea / Structural Analogy');
    expect(idea.frontmatter.doi).toBeUndefined();
    expect(idea.frontmatter.conceptDoi).toBeUndefined();
    expect(idea.raw).not.toMatch(/DOI pending|zenodoDepositStatus:|\/home\/mumega/);
    for (const text of ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'not an externally', 'Ordinary exact joint mimic', 'no identification']) expect(idea.body).toContain(text);
    expect(fs.statSync(path.join(root, 'public/media/en/papers/FRC-787-101/cover-thumb.webp')).size).toBeLessThan(16_000);
  });

  it('publishes the dated dispatch in blog, RSS, Atom, and sitemap with indexable metadata', async () => {
    const post = getBlogPost('en', postId)!;
    expect(post.frontmatter.status).toBe('published');
    expect(post.frontmatter.noindex).not.toBe(true);
    expect(isCurrentReadingContent('blog', post.frontmatter)).toBe(true);
    const visible = getBlogPosts('en').filter((item) => isCurrentReadingContent('blog', item.frontmatter))
      .sort((a, b) => (b.frontmatter.date || '').localeCompare(a.frontmatter.date || ''));
    expect(visible[0].frontmatter.id).toBe(postId);
    const metadata = await blogMetadata({ params: Promise.resolve({ lang: 'en', id: postId }) });
    expect(metadata.robots).not.toEqual(expect.objectContaining({ index: false }));
    const url = `https://fractalresonance.com/en/blog/${postId}`;
    for (const feed of [rss, atom]) {
      const response = await feed(new Request('https://fractalresonance.com/en/feed.xml'), { params: Promise.resolve({ lang: 'en' }) });
      expect(response.status).toBe(200);
      expect(await response.text()).toContain(url);
    }
    expect(sitemap().some((entry) => entry.url === url)).toBe(true);
    // Exercise the actual client renderer and sanitizer used by the blog page.
    const { container, unmount } = render(<MarkdownContent html={renderMarkdown(post.body, 'en')} />);
    expect(container.querySelectorAll('table')).toHaveLength(2);
    for (const record of ['24874058', '24874059', '24874061', '24874062', '24874069']) expect(container.querySelector(`a[href="https://doi.org/10.5281/zenodo.${record}"]`)).not.toBeNull();
    unmount();
    for (const text of ['94/99', '68.4%', '1.21', '2.99', '55 objections', '17.885932', 'Test Idea / Structural Analogy']) expect(post.body).toContain(text);
  }, 60_000); // Real feeds and sitemap traverse all four locales of the corpus.
});
