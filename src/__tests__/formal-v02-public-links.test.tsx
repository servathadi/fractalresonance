import fs from 'node:fs';
import { createHash } from 'node:crypto';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeHub } from '@/components/pages/HomeHub';
import { getLanguages, getPaper } from '@/lib/content';
import ChangelogPage from '@/app/[lang]/changelog/page';
import RoadmapPage from '@/app/[lang]/roadmap/page';
import { getChangelog } from '@/lib/program-updates-data';
import { validateProgramUpdates } from '../../scripts/validate-program-updates.mjs';

const read = (name: string) => fs.readFileSync(`public/${name}`, 'utf8');
const privateSource = 'https://github.com/servathadi/frc-program';

describe('FRC 830.006 v0.2 source sync and public provenance', () => {
  it('keeps changelog reading destinations within each milestone subject', () => {
    const changes = getChangelog().entries.flatMap((entry) => entry.changes);
    const subjectPapers: Record<string, string[]> = {
      'dialogue-650-005-v01': ['FRC-650-005'],
      'dialogue-650-002-v01': ['FRC-650-002'],
      'dialogue-650-004-v01': ['FRC-650-004'],
      'multi-830-301-v01': ['FRC-830-301'],
      'dialogue-650-001-v02': ['FRC-650-001', 'FRC-566-030', 'FRC-826-829'],
      'monograph-cover-system': ['FRC-650-001'],
      'ai-full-corpus-parity': [],
      'wave4-direct-pdf-parity': [],
      'formal-v02': ['FRC-830-006'],
      'formal-lean-ci': ['FRC-830-006'],
      'formal-source-audit': ['FRC-830-006'],
      'formal-real-t6': ['FRC-830-006'],
      'book-pdfs-v42-routing-schema': [],
      'lean-comparator': ['FRC-830-006'],
      'live-coordination': ['FRC-841-101'],
      'wave4-formal-zenodo': ['FRC-830-006'],
      'wave4-live-zenodo': ['FRC-841-101'],
      'wave4-governance-audit': ['FRC-841-102'],
      'wave4-mumega-companions': [],
      'open-system-v42': [],
      'wave2-dois': ['FRC-100-001', 'FRC-100-004', 'FRC-100-006', 'FRC-100-006-002', 'FRC-100-010'],
      'coordination-r6': ['FRC-841-100'],
      'harmonics-and-numbering': ['FRC-566-031'],
      'living-core-and-program-update': ['FRC-100-003', 'FRC-100-005', 'FRC-100-007', 'FRC-100-008', 'FRC-100-009', 'FRC-787-101'],
      'monograph-covers': ['FRC-700-000'],
      'frontier-wave': ['FRC-830-005', 'FRC-100-006'],
      stewardship: [],
    };
    for (const change of changes) {
      expect(subjectPapers, change.id).toHaveProperty(change.id);
      for (const link of change.links) {
        if (link.url.startsWith('/en/papers/')) expect(subjectPapers[change.id], `${change.id}: ${link.url}`).toContain(link.url.split('/').pop());
        if (link.url.startsWith('/en/books/')) expect(change.id).toBe('open-system-v42');
      }
    }
    const urls = (id: string) => changes.find((change) => change.id === id)!.links.map((link) => link.url);
    expect(urls('wave2-dois')).not.toContain('/en/papers/FRC-100-008');
    expect(urls('wave2-dois')).toContain('https://github.com/servathadi/fractalresonance/pull/339');
    expect(urls('open-system-v42')).not.toContain('/en/papers/FRC-100-000');
    expect(urls('open-system-v42')).toContain('/en/books/the-open-system');
    // Validate every changelog and roadmap target, including PDFs, guides, and ledger anchors.
    expect(validateProgramUpdates(process.cwd())).toEqual({ ok: true, errors: [] });
  });

  it('preserves the canonical scientific body after the documented link and math adaptations', () => {
    // Regression pin of the site body after removing the site receipt. The body follows the merged
    // source main (a696d4f) with only the carrier adaptations in docs/verification/wave4-zenodo-site-sync.md.
    const body = getPaper('en', 'FRC-830-006')!.body
      .replace(/> \*\*Site source-sync receipt[\s\S]*?\n\n(?=# FRC 830\.006)/, '').trim();
    expect(createHash('sha256').update(body).digest('hex')).toBe('a76f20101086ce3115451432764af3c0a88ce0949ed3ff284993b94c19dda2ed');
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
    expect(entry.publicationState).toBe('working preprint (v0.2, Zenodo DOI live)');
    expect(entry.date).toBe('2026-12-08');
    expect(entry.statusNote).toContain('§11 preserves the verbatim pre-merge submission note from 4439a025');
    expect(entry.statusNote).toContain('servathadi/frc-program#61 subsequently merged at 4439a025 after claude-opus-5-5 review ACCEPT at cdc0ed98');
    expect(entry.doi).toBe('10.5281/zenodo.24985849');
    expect(entry.conceptDoi).toBe('10.5281/zenodo.24985848');
    expect(entry.pdfUrl).toBeUndefined(); // The PDF is distributed from Zenodo, not hosted here.
    for (const text of ['24 theorem/axiom reports', '13 theorem/axiom reports', '41 audit/kernel/correspondence controls', '5 root', '15 companion/provenance', '21 focused kernel/N8', 'claude-opus-5-5 review ACCEPT', '47905171528', 'Human mathematical peer review and physical validation remain open']) expect(paper.raw).toContain(text);
    for (const name of ['roadmap.json', 'changelog.json']) {
      const text = read(name);
      for (const value of ['servathadi/frc-program#61', '4439a025348dec4a57c09caa14cfbed4bcaaaac9', '47905171528', '47884372095', '7c379344', '(private source repo)']) expect(text).toContain(value);
    }
    const formalNext = JSON.parse(read('roadmap.json')).pillars[0].milestones.find((m: { id: string }) => m.id === 'formal-next').description;
    for (const value of ['T1', 'T4', 'T5', 'T6', '700.006 §§3.3,5', '566.001', '841.100', 'human mathematical peer review']) expect(formalNext).toContain(value);
    for (const name of ['llms.txt', 'agent.json', 'agent.md']) expect(read(name)).not.toContain(privateSource);
  });

  it('renders current formal copy and merged milestone across all four locales', async () => {
    for (const lang of getLanguages()) {
      const home = renderToStaticMarkup(await HomeHub({ lang, view: 'kasra' }));
      expect(home).toContain('FRC 830.006 v0.2');
      expect(home).toContain('24 root + 13 Mathlib real-domain theorems');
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
