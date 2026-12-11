import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/react';
import renderMathInElement from 'katex/contrib/auto-render';
import { describe, expect, it, vi } from 'vitest';
import { PapersIndex } from '@/components/pages/PapersIndex';
import { generateMetadata } from '@/app/[lang]/papers/[id]/page';
import { getContentsByTag, getPaper, getTaxonomyRouteSlugs, isCurrentReadingContent } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
import { canonicalizeTaxon, deriveSeriesTaxon } from '@/lib/taxonomy';
import { findForbiddenAiEntrypointStrings, generateEntrypoints } from '../../scripts/generate-ai-entrypoints.mjs';

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/papers',
  useSearchParams: () => new URLSearchParams(),
}));

const id = 'FRC-650-001';
const doi = '10.5281/zenodo.25065266';
const conceptDoi = '10.5281/zenodo.25065265';
const recordUrl = 'https://zenodo.org/records/25065266';
const alphaxiv = 'https://www.alphaxiv.org/abs/2612.frc-650-001-synchronization-dissipation-reciprocity';
const obsoleteState = /\b(?:reserved|unsubmitted|pending)\b/i;
const read = (name: string) => fs.readFileSync(path.join(process.cwd(), 'public', name), 'utf8');

describe('FRC 650.001 published working preprint', () => {
  it('preserves frozen PDF bytes and exposes the figure used by the manuscript', () => {
    const bytes = fs.readFileSync(path.join(process.cwd(), 'public/paper-pdfs', `${id}.pdf`));
    expect(bytes.length).toBe(451174);
    expect(crypto.createHash('sha256').update(bytes).digest('hex')).toBe('98f2d989e80b50cf2bbdd527517f7a118637c1b311d40c1ffabe86021764d68d');
    expect(crypto.createHash('md5').update(bytes).digest('hex')).toBe('3ae51acc32933f775680f203db157c29');
    const paper = getPaper('en', id)!;
    const images = [...paper.body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)];
    expect(images).toHaveLength(1);
    for (const [, src] of images) expect(fs.existsSync(path.join(process.cwd(), 'public', src))).toBe(true);
    expect(images[0][1]).toBe('/media/en/papers/FRC-650-001/summary.png');
    expect(paper.frontmatter.cover).toBe('/media/en/papers/FRC-650-001/cover.png');
    const figure = fs.readFileSync(path.join(process.cwd(), 'public', images[0][1]));
    expect(crypto.createHash('sha256').update(figure).digest('hex')).toBe('c941dbb30b619a9082ba66fa1d65644b6f2583fa6dd35681dd00095e67bc35c8');
  });

  it('uses the monograph cover for social previews without landscape dimensions', async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ lang: 'en', id }) });
    const cover = `https://fractalresonance.com/media/en/papers/${id}/cover.png`;
    expect(metadata.openGraph?.images).toEqual([{ url: cover, alt: getPaper('en', id)!.frontmatter.title }]);
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [cover] });
  });

  it('records live publication and the internal R2 gate without changing the frozen manuscript', () => {
    const paper = getPaper('en', id)!;
    const fm = paper.frontmatter;
    expect(isCurrentReadingContent('paper', fm)).toBe(true);
    expect(fm).toMatchObject({ status: 'published', version: 'v0.1', doi, conceptDoi, zenodoUrl: recordUrl, alphaxivUrl: alphaxiv, license: 'CC-BY-4.0', date: '2026-12-10', orcid: '0009-0004-7412-5129', canonStatus: 'frontier', register: 'physics' });
    expect(fm.publicationState).toContain('published on Zenodo');
    expect(fm.publicationState).toContain('R2 GREEN');
    expect(fm.statusNote).toContain('R2 GREEN (P0 0 / P1 0 / P2 0)');
    expect(fm.statusNote).toContain('not external journal peer acceptance');
    expect(fm.statusNote).toContain('2026-12-10T19:47:39Z');
    expect(fm.statusNote).toContain('zenodo.org/communities/frc');
    const bodyStart = paper.raw.indexOf('## When Does Synchronization');
    expect(paper.raw.slice(0, bodyStart)).not.toMatch(obsoleteState);
    expect(crypto.createHash('sha256').update(paper.raw.slice(bodyStart)).digest('hex')).toBe('73b3ad1627afcc73eb94d7dd6a9709f32d45ccadfbe699af741bd44b5149eb92');
    expect(paper.raw.slice(0, bodyStart)).toContain('published after the frozen manuscript was prepared');
    for (const text of ['arXiv:2512.09718v3', 'arXiv:2604.24553v3', 'Constant $k^*$ loses', 'Unilateral UP-forcing loses', 'Strong phase-only coupling on soft amplitudes loses', '37/37', '18/18', '550 grid evaluations', '558 evaluations total', '24/24', 'not a uniform threshold for all 24 wedge points', 'Source [1, Eq. (49a)] omits', 'Uncancelled Eq. (9)', 'kernel uses both coupling assumptions and checks cancellation to (12)', 'Antigravity / Gemini 4 Neon', 'gpt-6.1-sol', 'claude-opus-5-5']) expect(paper.raw).toContain(text);
    expect(fm.abstract).toContain('558 finite-generator evaluations');
    expect(fm.tldr).toContain('558 finite-generator evaluations');
    expect(fm).toMatchObject({ aiDisclosure: expect.stringContaining('Claude (claude-opus-5-5)') });
    expect(findForbiddenAiEntrypointStrings(paper.raw)).toEqual([]);
  });

  it('renders the complete mathematics and uses reachable public links', () => {
    const element = document.createElement('div');
    element.innerHTML = renderMarkdown(getPaper('en', id)!.body, 'en');
    renderMathInElement(element, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: true,
      strict: false,
    });
    expect(element.querySelector('.katex-error')).toBeNull();
    const prose = element.cloneNode(true) as HTMLElement;
    prose.querySelectorAll('pre, code').forEach((node) => node.remove());
    expect(prose.textContent).not.toContain('$');
    expect(element.querySelector('sup a[href="#normalization-note"]')).not.toBeNull();
    expect(element.querySelector('h4#normalization-note')).not.toBeNull();
    expect(prose.textContent).not.toContain('[^normalization]');
    for (const anchor of element.querySelectorAll('a')) {
      const href = anchor.getAttribute('href')!;
      expect(href).toMatch(/^(?:https:\/\/|\/paper-pdfs\/|#)/);
      if (href.startsWith('/paper-pdfs/')) expect(fs.existsSync(path.join(process.cwd(), 'public', href))).toBe(true);
    }
  }, 30_000);

  it('provides a 650 series route and a visible library card', () => {
    expect(canonicalizeTaxon('650 series')).toBe('frc-650');
    expect(deriveSeriesTaxon(id)).toBe('frc-650');
    expect(getTaxonomyRouteSlugs('en')).toContain('frc-650');
    expect(getContentsByTag('en', 'frc-650').map((item) => item.content.frontmatter.id)).toContain(id);
    const { container } = render(<PapersIndex lang="en" basePath="/en" view="kasra" />);
    expect(container.querySelector('a[href="/en/tags/frc-650"]')).not.toBeNull();
    expect(container.querySelector(`a[href="/en/papers/${id}"]`)?.textContent).toContain('published on Zenodo');
    expect(container.querySelector('a[href="/en/papers?series=650"]')).not.toBeNull();
    const thumbnail = container.querySelector(`a[href="/en/papers/${id}"] img`)!;
    expect(thumbnail).toHaveAttribute('src', '/media/en/papers/FRC-650-001/cover-thumb.webp');
    expect(thumbnail).toHaveAttribute('data-cover-fit', 'cover');
    expect(fs.statSync(path.join(process.cwd(), 'public', thumbnail.getAttribute('src')!)).size).toBeLessThan(16_000);
  });

  it('keeps catalog, search and every generated AI route in deterministic parity', () => {
    const catalog = JSON.parse(read('catalog.json')).content.en.papers.find((p: { id: string }) => p.id === id);
    const search = JSON.parse(read('search-index-en.json')).documents.find((p: { id: string }) => p.id === id);
    const agent = JSON.parse(read('agent.json'));
    const entry = agent.frontier_route.find((p: { id: string }) => p.id === id);
    expect(catalog).toMatchObject({ doi, conceptDoi, alphaxivUrl: alphaxiv, version: 'v0.1', epistemicStatus: 'frontier', cover: `/media/en/papers/${id}/cover.png` });
    expect(catalog.taxons).toContain('frc-650');
    expect(catalog.abstract).toContain('558 finite-generator evaluations');
    expect(search.abstract).toContain('558 finite-generator evaluations');
    expect(search.taxons).toContain('frc-650');
    expect(search.epistemicStatus).toBe('frontier');
    expect(entry).toMatchObject({ doi, concept_doi: conceptDoi, zenodo_url: recordUrl, alphaxiv_url: alphaxiv, license: 'CC-BY-4.0', pdf_url: `/paper-pdfs/${id}.pdf` });
    expect(entry.publication_state).toContain('R2 GREEN');
    expect(entry.doi_status).toBeUndefined();
    expect(agent.paper_license_overrides[id]).toBe('CC-BY-4.0');
    const first = generateEntrypoints(process.cwd()).files;
    expect(generateEntrypoints(process.cwd()).files).toEqual(first);
    for (const name of ['llms.txt', 'llms-full.txt', 'agent.md', 'agent.json']) {
      expect(read(name)).toBe(first[`public/${name}`]);
      expect(read(name)).toContain(id);
      expect(read(name)).toContain(doi);
      expect(read(name)).toContain(conceptDoi);
      expect(read(name)).toContain('CC-BY-4.0');
      expect(findForbiddenAiEntrypointStrings(read(name))).toEqual([]);
    }
    const digest = read('llms-full.txt').split(`#### ${id} — `)[1].split('\n#### ')[0];
    expect(digest).toContain('R2 GREEN');
    expect(digest).toContain('not external journal peer acceptance');
    expect(digest).toContain('- License: CC-BY-4.0');
    expect(digest).not.toMatch(obsoleteState);
    expect(digest).toContain('558 finite-generator evaluations');
    expect(digest).toContain('24/24');
    expect(digest).toContain('claude-opus-5-5');
    expect(digest).toContain(`- alphaXiv: ${alphaxiv}`);
    const liveSection = read('llms-full.txt').split('## 3. Live publication records')[1].split('## 4.')[0];
    expect(liveSection).toContain(`| ${id} | v0.1 | ${doi} | ${conceptDoi} | ${alphaxiv} |`);
    const rows = liveSection.split('\n').filter((line) => line.startsWith('| FRC-'));
    expect(liveSection).toContain(`(${rows.length} records)`);
    expect(liveSection).not.toMatch(obsoleteState);
    expect(agent.reciprocity_mathematics_route.find((p: { id: string }) => p.id === 'FRC-830-006').license).toBeUndefined();
  });

  it('keeps publication carriers and verification receipts free of obsolete state and internal routes', () => {
    const guide = fs.readFileSync('content/en/site/start-here.md', 'utf8');
    const block = guide.split('## Published oscillator benchmark')[1]?.split('\n## ')[0];
    expect(block).toBeDefined();
    expect(block).not.toMatch(obsoleteState);
    expect(block).toContain('R2 GREEN');
    for (const name of ['frc-650-001-site.md', 'frc-650-001-site-revision.md']) {
      const receipt = fs.readFileSync(path.join('docs/verification', name), 'utf8');
      expect(receipt).not.toMatch(/\bBranch:\s*`[^`]+`|\/(?:home|mnt)\//i);
      expect(receipt).not.toMatch(obsoleteState);
    }
  });
});
