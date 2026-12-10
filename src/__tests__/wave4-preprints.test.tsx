import fs from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/react';
import renderMathInElement from 'katex/contrib/auto-render';
import { describe, expect, it, vi } from 'vitest';
import { getPaper, getSitePage, isCurrentReadingContent } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
import { generateCitationMetadata } from '@/lib/metadata';
import { PapersIndex } from '@/components/pages/PapersIndex';

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/papers',
  useSearchParams: () => new URLSearchParams(),
}));

// [id, source PR, version DOI, concept DOI, alphaXiv URL]; FRC 566.031 has no deposit.
const papers = [
  ['FRC-830-006', 61, '10.5281/zenodo.24985849', '10.5281/zenodo.24985848', 'https://www.alphaxiv.org/abs/2612.frc-830-006-machine-checked-formal-core-lean4'],
  ['FRC-841-101', 52, '10.5281/zenodo.24985853', '10.5281/zenodo.24985852', 'https://www.alphaxiv.org/abs/2612.frc-841-101-live-system-multi-agent-coordination-audit'],
  ['FRC-841-102', 63, '10.5281/zenodo.24985861', '10.5281/zenodo.24985860', 'https://www.alphaxiv.org/abs/2612.frc-841-102-simulated-commons-to-production-governance'],
  ['FRC-566-031', 54, null, null, null],
] as const;
const stateOf = (id: string, doi: string | null) => `working preprint (${id === 'FRC-830-006' ? 'v0.2' : 'v0.1'}, ${doi ? 'Zenodo DOI live' : 'source merged'})`;
const readPublic = (name: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', name), 'utf8'));

describe('Wave 4 working preprints and permanent coordinates', () => {
  it.each(papers)('keeps %s visible as a preprint whose DOI state matches its public record', (id, pr, doi, conceptDoi, alphaxiv) => {
    const paper = getPaper('en', id)!;
    const fm = paper.frontmatter;
    expect(isCurrentReadingContent('paper', fm)).toBe(true);
    expect(fm.status).toBe('published'); // CMS visibility, separate from publicationState.
    const version = id === 'FRC-830-006' ? 'v0.2' : 'v0.1';
    expect(fm.version).toBe(version);
    expect(fm.publicationState).toBe(stateOf(id, doi));
    expect(fm.canonStatus).toBe('frontier');
    expect(fm.register).toBe('physics');
    expect(fm.statusNote).toContain(`servathadi/frc-program/main (PR #${pr},`);
    expect(fm.statusNote).toContain({
      'FRC-830-006': 'independent cross-family claude-opus-5-5 review ACCEPT',
      'FRC-841-101': 'independent cross-family Antigravity review',
      'FRC-841-102': 'Independent scientific, privacy and confidential-source correspondence review remains open',
      'FRC-566-031': 'independent cross-family Antigravity review',
    }[id]);
    if (doi) {
      expect(fm.doi).toBe(doi);
      expect(fm.conceptDoi).toBe(conceptDoi);
      expect(fm.statusNote).toContain(doi);
      expect(fm.statusNote).toContain('zenodo.org/communities/frc');
      expect(fm.statusNote).toContain(alphaxiv);
      expect(paper.body).toContain(`https://doi.org/${doi}`);
      expect(paper.body).toContain(alphaxiv);
      expect(paper.body).toContain('https://doi.org/10.5281/zenodo.24985855');
      expect(paper.body).toContain('https://doi.org/10.5281/zenodo.24985857');
      expect(paper.body).toContain('https://mumega.com/papers/');
    } else {
      expect(fm.doi).toBeUndefined();
      expect(fm.conceptDoi).toBeUndefined();
    }
    expect(paper.raw).not.toMatch(/DOI pending|zenodoDepositStatus:|reserved-unpublished|DOI reservation does not/i);
    expect(paper.body).toContain('private source repo');
    expect(paper.body).toContain(id === 'FRC-830-006' ? 'servathadi/frc-program#61' : `servathadi/frc-program/pull/${pr}`);
    expect(generateCitationMetadata({ title: fm.title, author: fm.author!, date: fm.date, id, lang: 'en', url: fm.canonicalUrl, doi: fm.doi }).citation_doi).toBe(doi ?? undefined);
  });

  it.each(papers)('renders %s math and resolves every site link without repository-relative paths', (id) => {
    const paper = getPaper('en', id)!;
    const element = document.createElement('div');
    element.innerHTML = renderMarkdown(paper.body, 'en');
    renderMathInElement(element, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: true,
      strict: false,
    });
    expect(element.querySelector('.katex-error')).toBeNull();
    const prose = element.cloneNode(true) as HTMLElement;
    prose.querySelectorAll('pre, code').forEach((node) => node.remove());
    expect(prose.textContent).not.toContain('$');
    for (const anchor of element.querySelectorAll('a')) {
      const href = anchor.getAttribute('href')!;
      expect(href).toMatch(/^(?:https:\/\/|\/en\/|#)/);
      if (!href.startsWith('/en/')) continue;
      const [target, fragment] = href.split('#');
      const linked = target.startsWith('/en/papers/')
        ? getPaper('en', target.split('/').pop()!)
        : getSitePage('en', target.split('/').pop()!);
      expect(linked, href).not.toBeNull();
      if (fragment) expect(renderMarkdown(linked!.body, 'en'), href).toContain(`id="${fragment}"`);
    }
  });

  it('retains the negative results and distinguishes scheduled failures from classified timeouts', () => {
    const audit = getPaper('en', 'FRC-841-101')!.body;
    for (const text of ['94/99', '154/225', '44/47', '46/47', '0/47', 'Classification discrepancy', 'Measurement-Limited', 'No independently timestamped preregistration']) expect(audit).toContain(text);
    const harmonics = getPaper('en', 'FRC-566-031')!.body;
    for (const text of ['[-0.000262, 0.000467]', '`next = y`', 'future-target leakage control', 'FRC 841.004 §4.2', 'not generally a fuzzy degree', 'no Lean']) expect(harmonics).toContain(text);
    const formal = getPaper('en', 'FRC-830-006')!.body;
    for (const text of ['What Is NOT Machine-Checked', 'Continuous physical PDEs', 'not continuous physical dynamics', 'Those payloads and authenticity remain separate audit obligations']) {
      // Frontmatter also carries the explicit physical-scope boundary.
      expect(getPaper('en', 'FRC-830-006')!.raw).toContain(text);
    }
    expect(formal).toContain('proposition faithfully translates a manuscript');
  });

  it('carries all four frontier preprints into catalog, search, and AI routes with exactly the declared DOIs', () => {
    const catalog = readPublic('catalog.json');
    const search = readPublic('search-index-en.json');
    const agent = readPublic('agent.json');
    const routes = [...agent.frontier_route, ...agent.reciprocity_mathematics_route];
    for (const [id, , doi, conceptDoi] of papers) {
      const entry = catalog.content.en.papers.find((item: { id: string }) => item.id === id);
      expect(entry.epistemicStatus).toBe('frontier');
      expect(entry.doi).toBe(doi ?? undefined);
      expect(entry.conceptDoi).toBe(conceptDoi ?? undefined);
      expect(entry.pdfUrl).toBeUndefined(); // Catalog entries do not carry paper PDF URLs.
      expect(entry.publicationState).toBe(stateOf(id, doi));
      expect(search.documents.find((item: { id: string }) => item.id === id).epistemicStatus).toBe('frontier');
      const ai = routes.find((item: { id: string }) => item.id === id);
      expect(ai.publication_state).toBe(stateOf(id, doi));
      expect(ai.doi).toBe(doi ?? undefined);
      if (doi) expect(ai.pdf_url).toBe(`/paper-pdfs/${id}.pdf`);
      else expect(ai.pdf_url).toBeUndefined(); // FRC 566.031 has no local PDF.
    }
  });

  it('surfaces permanent coordinates, the complete series map, and the living-core exception', () => {
    const body = getSitePage('en', 'start-here')!.body;
    const html = renderMarkdown(body, 'en');
    expect(html).toContain('id="how-frc-numbers-work"');
    expect(body).toContain('Only `100.xxx` updates in place');
    expect(body).toContain('Never erase, reuse, or silently redirect');
    expect(body).toContain('Outside `100.xxx`, a new concept needs a new FRC number');
    expect(body).toContain('`.Yxx`');
    for (const series of ['100', '566', '622', '700', '787', '820', '830', '840', '841', '900']) expect(body).toContain(`\`${series}.xxx\``);
    for (const [id] of papers) expect(html).toContain(`/en/papers/${id}`);
  });

  it('renders working-preprint status, tiny WebPs, and the numbering-guide link on the English paper list', () => {
    const { container } = render(<PapersIndex lang="en" basePath="/en" view="kasra" />);
    expect(container.querySelector('a[href="/en/start-here#how-frc-numbers-work"]')).not.toBeNull();
    for (const [id, , doi] of papers) {
      const card = container.querySelector(`a[href="/en/papers/${id}"]`)!;
      expect(card.textContent).toContain(stateOf(id, doi));
      const image = card.querySelector('img')!;
      const src = `/media/en/papers/${id}/cover-thumb.webp`;
      expect(image).toHaveAttribute('src', src);
      expect(image).toHaveAttribute('loading', 'lazy');
      expect(fs.statSync(path.join(process.cwd(), 'public', src)).size).toBeLessThan(16_000);
    }
  });
});
