import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ChangelogPage from '@/app/[lang]/changelog/page';
import RoadmapPage from '@/app/[lang]/roadmap/page';
import FalsificationsPage from '@/app/[lang]/falsifications/page';
import { getPaper } from '@/lib/content';
import { getChangelog, getRoadmap } from '@/lib/program-updates-data';
import { getFalsificationLedger } from '@/lib/falsifications';

describe('FRC 650.001 v0.2 program parity (Orca #477)', () => {
  it('carries the published manuscript identity through dated records and separates shipped from planned dialogue studies', () => {
    const paper = getPaper('en', 'FRC-650-001')!;
    const changelog = getChangelog();
    const roadmap = getRoadmap();
    expect(changelog.updated).toBe('2027-01-01');
    expect(roadmap.updated).toBe(changelog.updated);
    const changes = changelog.entries.find((e) => e.id === '2026-12-11')!.changes;
    const inaugural = changes.find((c) => c.id === 'dialogue-650-001-v02')!;
    for (const url of [paper.frontmatter.alphaxivUrl, `https://doi.org/${paper.frontmatter.doi}`, `https://doi.org/${paper.frontmatter.conceptDoi}`, '/en/papers/FRC-650-001', '/paper-pdfs/FRC-650-001.pdf']) {
      expect(inaugural.links.map((link) => link.url)).toContain(url);
    }
    expect(inaugural.summary).toContain('predeclared scale-invariant Boltzmann bridge');
    expect(inaugural.summary).toContain('not a state-fitted curve slope');
    expect(inaugural.summary).toContain('already established');
    expect(inaugural.summary).toContain('alpha_sys and alpha_EPR');
    const milestones = roadmap.pillars.flatMap((p) => p.milestones);
    expect(milestones.find((m) => m.id === 'dialogue-650-shipped')?.status).toBe('Verified / Shipped');
    const active = milestones.find((m) => m.id === 'dialogue-650-002-published')!;
    expect(active.status).toBe('Verified / Shipped');
    expect(active.links).toContainEqual({ label: 'Target paper: arXiv:2603.07206v1', url: 'https://arxiv.org/abs/2603.07206v1' });
    expect(active.description).toContain('Published 2026-12-20 on Zenodo');
    expect(active.links.map((l) => l.url)).toContain('/en/papers/FRC-650-002');
    expect(milestones.find((m) => m.id === 'dialogue-650-004-published')?.status).toBe('Verified / Shipped');
    expect(milestones.find((m) => m.id === 'dialogue-650-003-006-planned')?.status).toBe('Active Next');
    expect(milestones.find((m) => m.id === 'dialogue-650-005-published')?.status).toBe('Verified / Shipped');
    expect(milestones.find((m) => m.id === 'formal-source-audit')?.description).not.toContain('No Zenodo DOI or downloadable PDF is assigned');
    const parity = changelog.entries.find((e) => e.id === '2026-12-09-10')!;
    expect(parity.date).toBe('2026-12-10');
    expect(parity.changes.flatMap((c) => c.links.map((link) => link.url))).toEqual(expect.arrayContaining([
      '/llms-full.txt', 'https://shabrang.ca', '/paper-pdfs/FRC-830-006.pdf', '/paper-pdfs/FRC-841-101.pdf', '/paper-pdfs/FRC-841-102.pdf',
    ]));
  });

  it('records the prior-result confirmation and both thermodynamic losses without promoting deterministic or source-based evidence', () => {
    const ledger = getFalsificationLedger();
    expect(ledger.updated).toBe('2027-01-01');
    const entries = ledger.entries.filter((e) => e.id.startsWith('FL-650-001-'));
    expect(entries).toHaveLength(3);
    for (const entry of entries) {
      expect(entry.sourceIds).toHaveLength(entry.sourceVersions.length);
      entry.sourceIds.forEach((id, i) => expect(entry.sourceVersions[i]).toBe(getPaper('en', id)!.frontmatter.version));
      expect(entry.dois).toContain(getPaper('en', 'FRC-650-001')!.frontmatter.doi);
    }
    const open = entries.find((e) => e.id.endsWith('OPEN-LEDGER'))!;
    expect(open.disposition).toBe('STRUCTURAL_OBSTRUCTION');
    expect(open.evidenceSummary).toContain('not a state-fitted curve slope');
    expect(open.evidenceSummary).toContain('already established without a bath channel');
    expect(open.scopeBoundary).toContain('not a refutation');
    const sign = entries.find((e) => e.id.endsWith('THERMODYNAMIC-SIGN'))!;
    expect(sign.evidenceSummary).toContain('Delta EPR_sf <= 0 iff omega(K_X f_X - K_Y f_Y) <= 0');
    expect(sign.evidenceSummary).toContain('a positive product raises dissipation');
    expect(sign.metrics).toMatchObject({ finite_generator_evaluations: 558, max_stationary_residual: 5.68e-14, negative_wedge_cells_N80: 24, sampled_wedge_cells_N80: 24, checked_size_reversal_probes: 2, checked_probe_reversal_N: 240 });
    expect(sign.scopeBoundary).toContain('not a uniform threshold');
    const soft = entries.find((e) => e.id.endsWith('SOFT-AMPLITUDE'))!;
    expect(soft.metrics.radial_Fisher_contribution).toBe('subleading');
    expect(soft.evidenceSummary).toContain('leading logarithmic term is carried by sigma_var');
    expect(soft.scopeBoundary).toContain('no stationary PDE or Langevin trajectory');
    const digest = fs.readFileSync('public/llms-full.txt', 'utf8');
    for (const entry of entries) expect(digest).toContain(entry.id);
  });

  it.each(['en', 'es', 'fa', 'fr'])('updates all %s views through the existing canonical-English record pattern', async (lang) => {
    const params = Promise.resolve({ lang });
    const changelog = renderToStaticMarkup(await ChangelogPage({ params }));
    const roadmap = renderToStaticMarkup(await RoadmapPage({ params }));
    const ledger = renderToStaticMarkup(await FalsificationsPage({ params }));
    for (const html of [changelog, roadmap, ledger]) {
      expect(html).toContain('2027-01-01');
      expect(html).toContain('FRC 650.001');
      expect(html).toContain('10.5281/zenodo.25076574');
      expect(html).not.toMatch(/https:\/\/github\.com\/servathadi\/frc-program(?:\/|\b)/);
      expect(html).not.toMatch(/\{\{[^}]+\}\}|\[object Object\]|undefined/);
    }
    if (lang !== 'en') {
      expect(changelog).toContain('Research records are maintained in English');
      expect(roadmap).toContain('Research records are maintained in English');
    }
    for (const id of ['FL-650-001-OPEN-LEDGER', 'FL-650-001-THERMODYNAMIC-SIGN', 'FL-650-001-SOFT-AMPLITUDE']) expect(ledger).toContain(`id="${id}"`);
  });
});
