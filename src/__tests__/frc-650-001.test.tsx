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
const doi = '10.5281/zenodo.25076574';
const conceptDoi = '10.5281/zenodo.25065265';
const recordUrl = 'https://zenodo.org/records/25076574';
const alphaxiv = 'https://www.alphaxiv.org/abs/2612.frc-650-001-synchronization-dissipation-reciprocity';
const obsoleteState = /\b(?:reserved|unsubmitted|pending)\b/i;
const read = (name: string) => fs.readFileSync(path.join(process.cwd(), 'public', name), 'utf8');

describe('FRC 650.001 published working preprint', () => {
  it('preserves frozen PDF bytes and exposes the figure used by the manuscript', () => {
    const bytes = fs.readFileSync(path.join(process.cwd(), 'public/paper-pdfs', `${id}.pdf`));
    expect(bytes.length).toBe(496324);
    expect(crypto.createHash('sha256').update(bytes).digest('hex')).toBe('5ffa2b5bf88001f24345a873ca8a56eb3c6fb3d7de5fca94ff5253cb42f4a9c1');
    expect(crypto.createHash('md5').update(bytes).digest('hex')).toBe('104b2a28d2405d3a5ef9001f6b58ec8e');
    const paper = getPaper('en', id)!;
    const images = [...paper.body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)];
    expect(images).toHaveLength(1);
    for (const [, src] of images) expect(fs.existsSync(path.join(process.cwd(), 'public', src))).toBe(true);
    expect(images[0][1]).toBe('/media/en/papers/FRC-650-001/summary.png');
    expect(paper.frontmatter.cover).toBe('/media/en/papers/FRC-650-001/cover.png');
    const figure = fs.readFileSync(path.join(process.cwd(), 'public', images[0][1]));
    expect(crypto.createHash('sha256').update(figure).digest('hex')).toBe('6a422187ad39234400cfd3b615c495681ccd136d77a75d7fe0c7c7735048bcad');
    for (const [name, hash] of [
      ['cover.png', 'ad8bda98b8e9c7e70a3ba149997b4b150f350a8c0170c8cabe1cb1bf9bdcc99d'],
      ['cover-thumb.webp', 'f408e2e0fcddac3daabc89e5f9371e1783a92765dd65e3d29de80fb474679a47'],
    ]) {
      const cover = fs.readFileSync(path.join(process.cwd(), 'public/media/en/papers', id, name));
      expect(crypto.createHash('sha256').update(cover).digest('hex')).toBe(hash);
    }
  });

  it('uses the monograph cover for social previews without landscape dimensions', async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ lang: 'en', id }) });
    const cover = `https://fractalresonance.com/media/en/papers/${id}/cover.png`;
    expect(metadata.openGraph?.images).toEqual([{ url: cover, alt: getPaper('en', id)!.frontmatter.title }]);
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [cover] });
  });

  it('records v0.2 publication, lineage, internal gate scope and the frozen erratum', () => {
    const paper = getPaper('en', id)!;
    const fm = paper.frontmatter;
    expect(isCurrentReadingContent('paper', fm)).toBe(true);
    expect(fm).toMatchObject({ status: 'published', version: 'v0.2', doi, conceptDoi, zenodoUrl: recordUrl, alphaxivUrl: alphaxiv, license: 'CC-BY-4.0', date: '2026-12-11', publicationDate: '2026-12-11', supersedes: 'FRC 650.001 v0.1 (10.5281/zenodo.25065266)', orcid: '0009-0004-7412-5129', canonStatus: 'frontier', register: 'physics' });
    expect(fm.related).toEqual(expect.arrayContaining(['FRC-566-030', 'FRC-826-829']));
    expect(fm.publicationState).toContain('published on Zenodo');
    expect(fm.publicationState).toContain('GREEN');
    expect(fm.statusNote).toContain('GREEN (P0 0 / P1 0 / P2 2 cosmetic Panel C label overlaps)');
    expect(fm.statusNote).toContain('not external journal peer acceptance');
    expect(fm.statusNote).toContain('2026-12-11');
    expect(fm.statusNote).toContain('f04a380a60559ff0972291de6a7280bd66f31a9e');
    expect(fm.statusNote).toContain('5ffa2b5bf88001f24345a873ca8a56eb3c6fb3d7de5fca94ff5253cb42f4a9c1');
    expect(fm.statusNote).toContain('zenodo.org/communities/frc');
    const bodyStart = paper.raw.indexOf('## When Does Synchronization');
    expect(paper.raw.slice(0, bodyStart)).not.toMatch(obsoleteState);
    expect(crypto.createHash('sha256').update(paper.raw.slice(bodyStart)).digest('hex')).toBe('8b6b302da037e702c3c05d0c8e431c143d9c462548a43f0a6d3c67e4114523b3');
    for (const text of ['Version / Erratum Note (v0.2)', 'FRC 566.030 v1.3', 'FRC 826.829 v1.5', 'k^*_{\\mu_{\\rm nat}}=1', '\\alpha_{\\rm sys}', '\\alpha_{\\rm EPR}', 'confirms FRC 566.030', 'To address [3, §8]', 'C=r^2', '\\frac{\\kappa r}{2}', '\\kappa r=2', 'dS_{\\rm env}', 'arXiv:2512.09718v3', 'arXiv:2604.24553v3', 'Unilateral UP-forcing loses', 'Strong phase-only coupling on soft amplitudes loses', '37/37', '18/18', '550 grid evaluations', '558 evaluations total', '24/24', 'not a uniform threshold for all 24 wedge points', 'Source [1, Eq. (49a)] omits', 'Uncancelled Eq. (9)', 'kernel uses both coupling assumptions and checks cancellation to (12)', 'Antigravity / Gemini 4 Neon', 'gpt-6.1-sol', 'claude-opus-5-5']) expect(paper.raw).toContain(text);
    expect(fm.abstract).toContain('predeclared');
    expect(fm.abstract).toContain('it does not refute their bridge');
    expect(fm.tldr).toContain('predeclared scale-invariant Boltzmann bridge');
    expect(fm.abstract).not.toContain('constant state-entropy slope fails');
    expect(paper.raw).not.toMatch(obsoleteState);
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
    expect(catalog).toMatchObject({ doi, conceptDoi, alphaxivUrl: alphaxiv, version: 'v0.2', epistemicStatus: 'frontier', cover: `/media/en/papers/${id}/cover.png` });
    expect(catalog.taxons).toContain('frc-650');
    expect(catalog.abstract).toContain('558 finite-generator evaluations');
    expect(search.abstract).toContain('558 finite-generator evaluations');
    expect(search.taxons).toContain('frc-650');
    expect(search.epistemicStatus).toBe('frontier');
    expect(entry).toMatchObject({ doi, concept_doi: conceptDoi, zenodo_url: recordUrl, alphaxiv_url: alphaxiv, license: 'CC-BY-4.0', pdf_url: `/paper-pdfs/${id}.pdf` });
    expect(entry.publication_state).toContain('GREEN');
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
    expect(digest).toContain('GREEN');
    expect(digest).toContain('FRC 566.030 v1.3');
    expect(digest).toContain('predeclared scale-invariant Boltzmann bridge');
    expect(digest).toContain('not external journal peer acceptance');
    expect(digest).toContain('- License: CC-BY-4.0');
    expect(digest).not.toMatch(obsoleteState);
    expect(digest).toContain('558 finite-generator evaluations');
    expect(digest).toContain('24/24');
    expect(digest).toContain('claude-opus-5-5');
    expect(digest).toContain(`- alphaXiv: ${alphaxiv}`);
    const liveSection = read('llms-full.txt').split('## 3. Live publication records')[1].split('## 4.')[0].split('### Reserved')[0];
    expect(liveSection).toContain(`| ${id} | v0.2 | ${doi} | ${conceptDoi} | ${alphaxiv} |`);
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
    expect(block).toContain('v0.2');
    expect(block).toContain(doi);
    expect(block).toContain(conceptDoi);
    expect(block).toContain('GREEN (P0 0 / P1 0 / P2 2');
    expect(block).toContain('FRC 566.030 v1.3');
    expect(block).toContain('scale-invariant Boltzmann bridge');
    for (const name of ['frc-650-001-site.md', 'frc-650-001-site-revision.md']) {
      const receipt = fs.readFileSync(path.join('docs/verification', name), 'utf8');
      expect(receipt).not.toMatch(/\bBranch:\s*`[^`]+`|\/(?:home|mnt)\//i);
      expect(receipt).not.toMatch(obsoleteState);
    }
  });
});
