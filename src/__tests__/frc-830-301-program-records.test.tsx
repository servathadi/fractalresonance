import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ChangelogPage from '@/app/[lang]/changelog/page';
import RoadmapPage from '@/app/[lang]/roadmap/page';
import { getLanguages } from '@/lib/content';
import { getChangelog, getRoadmap } from '@/lib/program-updates-data';

const publicLinks = [
  '/en/papers/FRC-830-301',
  '/paper-pdfs/FRC-830-301.pdf',
  'https://doi.org/10.5281/zenodo.25137558',
  'https://doi.org/10.5281/zenodo.25137557',
  'https://www.alphaxiv.org/abs/2612.frc-830-301-multi-way-coherence-blindness-open-ledger',
];
const scope = [
  '51 zero-sorry', 'lean-multi/ (7)', 'mathlib-real/FRCMulti/ (44)', '0 custom axioms',
  '96/96 axiom reports', '13/13 Python tests', '438 numerical residuals', '5.33e-15',
  'servathadi/frc-program#66 (private source repo)', 'e3c2ac08b2e97a68cc1ff36d70c5a7e5c243e2a4',
  '49037916938', 'Human mathematical peer review and physical validation remain open',
];
const privateRepo = /github\.com\/servathadi\/frc-program(?![\w-])/;

describe('FRC 830.301 v0.1 roadmap and changelog parity', () => {
  it('ships a formal-core milestone with scoped claims and public links', () => {
    const formal = getRoadmap().pillars.find((pillar) => pillar.id === 'formal-core')!;
    const milestone = formal.milestones.find((item) => item.id === 'formal-multi-830-301')!;
    expect(milestone).toMatchObject({ status: 'Verified / Shipped' });
    expect(milestone.title).toContain('FRC 830.301 v0.1');
    for (const text of scope) expect(milestone.description).toContain(text);
    expect(milestone.links.map((link) => link.url)).toEqual(publicLinks);
  });

  it('records the 2026-12-12 changelog entry between 2026-12-20 and 2026-12-11', () => {
    const { entries } = getChangelog();
    const index = entries.findIndex((entry) => entry.date === '2026-12-12');
    expect([entries[index - 1]?.date, entries[index]?.date, entries[index + 1]?.date]).toEqual(['2026-12-20', '2026-12-12', '2026-12-11']);
    const change = entries[index].changes.find((item) => item.id === 'multi-830-301-v01')!;
    expect(change.title).toContain('FRC 830.301 v0.1');
    for (const text of scope) expect(change.summary).toContain(text);
    expect(change.links.map((link) => link.url)).toEqual(publicLinks);
  });

  it('renders both records in every locale without private-repository links', async () => {
    expect(JSON.stringify([getRoadmap(), getChangelog()])).not.toMatch(privateRepo);
    for (const lang of getLanguages()) {
      for (const page of [ChangelogPage, RoadmapPage]) {
        const html = renderToStaticMarkup(await page({ params: Promise.resolve({ lang }) }));
        expect(html).toContain('FRC 830.301 v0.1');
        expect(html).not.toMatch(privateRepo);
      }
    }
  });
});
