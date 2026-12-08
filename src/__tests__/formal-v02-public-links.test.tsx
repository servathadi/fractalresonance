import fs from 'node:fs';
import { createHash } from 'node:crypto';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeHub } from '@/components/pages/HomeHub';
import { getLanguages, getPaper } from '@/lib/content';
import ChangelogPage from '@/app/[lang]/changelog/page';
import RoadmapPage from '@/app/[lang]/roadmap/page';

const read = (name: string) => fs.readFileSync(`public/${name}`, 'utf8');
const privateSource = 'https://github.com/servathadi/frc-program';

describe('FRC 830.006 v0.2 source sync and public provenance', () => {
  it('preserves the canonical scientific body after the documented link and math adaptations', () => {
    // Derived from the exact merged source at 4439a025, not from site-generated metadata.
    const body = getPaper('en', 'FRC-830-006')!.body
      .replace(/> \*\*Site source-sync receipt[^\n]*\n>\n> [^\n]*\n\n/, '').trim();
    expect(createHash('sha256').update(body).digest('hex')).toBe('7c18c2d6266a21f16b26451835e9bb972c3ff1d1c622e4148fb83a3d70a180da');
  });

  it.each(['roadmap.json', 'changelog.json', 'falsification-ledger.json', 'catalog.json'])('keeps %s free of private repository URL targets', (name) => {
    // Check every nested string, including urls arrays, canonicalUrl and externalLinks.
    const visit = (value: unknown): void => {
      if (typeof value === 'string') expect(value).not.toContain(privateSource);
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value).forEach(visit);
    };
    visit(JSON.parse(read(name)));
  });

  it('records the merged source, exact counts and remaining scientific obligations', () => {
    const paper = getPaper('en', 'FRC-830-006')!;
    const catalog = JSON.parse(read('catalog.json'));
    const entry = catalog.content.en.papers.find((p: { id: string }) => p.id === paper.frontmatter.id);
    expect(entry.version).toBe('v0.2');
    expect(entry.publicationState).toBe('working preprint (v0.2, source merged)');
    expect(entry.date).toBe('2026-12-07');
    for (const key of ['doi', 'conceptDoi', 'pdfUrl']) expect(entry[key]).toBeUndefined();
    for (const text of ['24 theorem/axiom reports', '13 theorem/axiom reports', '41 audit/kernel/correspondence controls', '5 root', '15 companion/provenance', '21 focused kernel/N8', 'claude-opus-5-5 review ACCEPT', '47905171528', 'Human mathematical peer review and physical validation remain open']) expect(paper.raw).toContain(text);
    for (const name of ['roadmap.json', 'changelog.json']) {
      const text = read(name);
      for (const value of ['servathadi/frc-program#61', '4439a025348dec4a57c09caa14cfbed4bcaaaac9', '47905171528', '47884372095', '7c379344', '(private source repo)']) expect(text).toContain(value);
    }
    const formalNext = JSON.parse(read('roadmap.json')).pillars[0].milestones.find((m: { id: string }) => m.id === 'formal-next').description;
    for (const value of ['T1', 'T4', 'T5', 'T6', '700.006 §§3.3,5', '566.001', '841.100', 'human mathematical peer review', 'Zenodo/alphaXiv']) expect(formalNext).toContain(value);
    for (const name of ['llms.txt', 'agent.json', 'agent.md']) expect(read(name)).not.toContain(privateSource);
  });

  it('renders current formal copy and merged milestone across all four locales', async () => {
    for (const lang of getLanguages()) {
      const home = renderToStaticMarkup(await HomeHub({ lang, view: 'kasra' }));
      expect(home).toContain('FRC 830.006 v0.2');
      expect(home).toContain('24 core + 13 Mathlib real-domain theorems');
      expect(home).not.toMatch(/add Lean CI|7 challenges \/ 18 theorems|Statement-to-paper correspondence and independent review remain open|v0\.1 working preprint under review/);
      for (const page of [ChangelogPage, RoadmapPage]) {
        const html = renderToStaticMarkup(await page({ params: Promise.resolve({ lang }) }));
        expect(html).toContain('FRC 830.006 v0.2');
        expect(html).toContain('4439a025');
        expect(html).toContain('47905171528');
        expect(html).not.toContain(privateSource);
      }
    }
    for (const name of ['HomeProgramHighlights.tsx', 'pages/HomeHub.tsx', 'ResearchMapSection.tsx']) expect(fs.readFileSync(`src/components/${name}`, 'utf8')).not.toMatch(/add Lean CI|7 challenges \/ 18 theorems/);
  });
});
