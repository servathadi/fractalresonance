import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ChangelogPage, { generateStaticParams as changelogParams, generateMetadata as changelogMetadata } from '@/app/[lang]/changelog/page';
import RoadmapPage, { generateStaticParams as roadmapParams, generateMetadata as roadmapMetadata } from '@/app/[lang]/roadmap/page';
import FalsificationsPage from '@/app/[lang]/falsifications/page';
import { ChangelogView, RoadmapView } from '@/components/ProgramUpdates';
import { getChangelog, getRoadmap } from '@/lib/program-updates-data';
import { CHANGELOG_TRACKS, ROADMAP_STATUSES } from '@/lib/program-updates';
import { getLanguages } from '@/lib/content';
import { getFalsificationLedger } from '@/lib/falsifications';
import { HomeHub } from '@/components/pages/HomeHub';
import sitemap from '@/app/sitemap';
import { validateProgramUpdates, validateProgramUpdateObjects } from '../../scripts/validate-program-updates.mjs';

afterEach(cleanup);

describe('Public program records (#288)', () => {
  it('exports both structured pages for every site language with canonical metadata and live HTML records', async () => {
    const expected = getLanguages().map((lang) => ({ lang }));
    expect(changelogParams()).toEqual(expected);
    expect(roadmapParams()).toEqual(expected);
    for (const { lang } of expected) {
      for (const [page, metadata, route, json] of [
        [ChangelogPage, changelogMetadata, 'changelog', '/changelog.json'],
        [RoadmapPage, roadmapMetadata, 'roadmap', '/roadmap.json'],
      ] as const) {
        const params = Promise.resolve({ lang });
        const html = renderToStaticMarkup(await page({ params }));
        expect(html).toContain('<h1');
        expect(html).toContain(json);
        expect(html).toContain('FRC 830.006');
        expect(html).toContain('FRC 841.101');
        expect(html).toContain('The Open System v42');
        expect(html).toContain('application/ld+json');
        expect(html).not.toContain('/home/mumega');
        const meta = await metadata({ params });
        expect(meta.alternates?.canonical).toBe(`https://fractalresonance.com/${lang}/${route}`);
        expect(meta.alternates?.languages).toHaveProperty('en');
      }
    }
  });

  it('filters individual changelog changes, preserves dates and sources, and restores all tracks', () => {
    const data = getChangelog();
    expect(data.entries.map((entry) => entry.date)).toEqual(['2027-01-01', '2026-12-20', '2026-12-12', '2026-12-11', '2026-12-10', '2026-12-08', '2026-12-07', '2026-12-05', '2026-12-03', '2026-11-27', '2026-11-24']);
    render(<ChangelogView data={data} />);
    const filter = screen.getByRole('combobox', { name: 'Filter by track' });
    expect(within(filter).getAllByRole('option').map((option) => option.textContent)).toEqual(['All', ...CHANGELOG_TRACKS]);
    for (const track of CHANGELOG_TRACKS) {
      fireEvent.change(filter, { target: { value: track } });
      const expected = data.entries.flatMap((entry) => entry.changes.filter((change) => change.tracks.includes(track)));
      const articles = screen.getAllByRole('article');
      expect(articles).toHaveLength(expected.length);
      for (const change of expected) expect(screen.getByRole('heading', { name: change.title })).toBeTruthy();
      for (const change of data.entries.flatMap((entry) => entry.changes).filter((change) => !change.tracks.includes(track))) {
        expect(screen.queryByRole('heading', { name: change.title })).toBeNull();
      }
      for (const article of articles) expect(within(article).getAllByRole('link').length).toBeGreaterThan(0);
    }
    fireEvent.change(filter, { target: { value: 'All' } });
    expect(screen.getAllByRole('article')).toHaveLength(data.entries.flatMap((entry) => entry.changes).length);
    expect(screen.getAllByText('2026-12-05')[0].getAttribute('datetime')).toBe('2026-12-05');
  }, 30_000);

  it('filters roadmap statuses without hiding their pillar context or promoting proposed experiments', () => {
    const data = getRoadmap();
    expect(data.pillars).toHaveLength(4);
    render(<RoadmapView data={data} />);
    const filter = screen.getByRole('combobox', { name: 'Filter by status' });
    for (const status of ROADMAP_STATUSES) {
      fireEvent.change(filter, { target: { value: status } });
      const expected = data.pillars.flatMap((pillar) => pillar.milestones.filter((item) => item.status === status));
      expect(screen.getAllByRole('article')).toHaveLength(expected.length);
      for (const pillar of data.pillars) {
        const heading = screen.queryByRole('heading', { name: pillar.title });
        expect(Boolean(heading)).toBe(pillar.milestones.some((item) => item.status === status));
      }
    }
    fireEvent.change(filter, { target: { value: 'All' } });
    expect(screen.getByText(/no external timestamp or experimental result/)).toBeTruthy();
    expect(screen.getByText(/^Active next means planned work with no promised dates\./)).toBeTruthy();
  });

  it('keeps 22 unique typed ledger entries, exact negative metrics, boundaries and public source versions', async () => {
    const ledger = getFalsificationLedger();
    expect(ledger.entries).toHaveLength(22);
    expect(new Set(ledger.entries.map((entry) => entry.id)).size).toBe(22);
    expect(ledger.summary.totalEntries).toBe(22);
    expect(Object.values(ledger.summary.byDisposition).reduce((a, b) => a + b, 0)).toBe(22);
    const entries = new Map(ledger.entries.map((entry) => [entry.id, entry]));
    expect(entries.get('FL-841-101-LIVE-LIVENESS')?.metrics).toMatchObject({ reap_failures: 94, total_failures: 99, scheduled_failures: 47, scheduled_total: 47, unknown_harness_pct: 68.4 });
    expect(entries.get('FL-841-100-R6-BACKOFF')?.metrics).toMatchObject({ held_out_signed_goodput: 7.6124, held_out_backoff_goodput: 7.9240, levels_lost_to_backoff: 7 });
    expect(entries.get('FL-566-031-LEAKAGE-AND-ERRATUM')?.metrics).toMatchObject({ r2_gain: 0.000113, r2_gain_ci_low: -0.000262, r2_gain_ci_high: 0.000467, leaking_next_mae: 0.000996, three_phase_complement: 1.5 });
    for (const id of ['FL-841-101-LIVE-LIVENESS', 'FL-841-100-R6-BACKOFF', 'FL-566-031-LEAKAGE-AND-ERRATUM']) {
      const entry = entries.get(id)!;
      expect(entry.sourceIds.length).toBe(entry.sourceVersions.length);
      expect(entry.scopeBoundary.length).toBeGreaterThan(80);
      expect(entry.externalLinks?.some((link) => link.url.startsWith('/en/papers/') && link.label.includes('(private source repo)'))).toBe(true);
    }
    const html = renderToStaticMarkup(await FalsificationsPage({ params: Promise.resolve({ lang: 'en' }) }));
    for (const id of entries.keys()) expect(html).toContain(`id="${id}"`);
  });

  it('keeps the roadmap ledger milestone count equal to the falsification ledger', () => {
    const count = getFalsificationLedger().entries.length;
    const roadmap = JSON.parse(JSON.stringify(getRoadmap()));
    const milestone = roadmap.pillars.flatMap((pillar: { milestones: { id: string; title: string }[] }) => pillar.milestones)
      .find((item: { id: string }) => item.id === 'physics-negative');
    expect(milestone.title).toBe(`${count} typed falsification-ledger entries`);
    milestone.title = `${count - 1} typed falsification-ledger entries`;
    expect(validateProgramUpdateObjects(getChangelog(), roadmap).errors).toContain(
      `roadmap physics-negative: title must be "${count} typed falsification-ledger entries" to match falsification-ledger.json`,
    );
  });

  it('makes the homepage pillars, latest update, featured works and tiny WebPs visible in exported HTML', async () => {
    const html = renderToStaticMarkup(await HomeHub({ lang: 'en', view: 'kasra' }));
    for (const text of ['Lean 4 formal core', 'Live-system multi-agent coordination', 'The Open System v42', 'Open falsification ledger', '22 entries', 'FRC 566.031', 'FRC 787.101']) expect(html).toContain(text);
    for (const route of ['changelog', 'roadmap', 'blog/2026-12-05-lean4-live-traces-open-system-v42', 'papers/FRC-830-006', 'papers/FRC-841-100', 'papers/FRC-841-101']) expect(html).toContain(`href="/en/${route}"`);
    expect(html).toContain('cover-thumb.webp');
    expect(html).not.toContain('src="/media/en/papers/FRC-830-006/cover.png"');
  });

  it('includes web and JSON routes in the sitemap and all AI entrypoints', () => {
    const urls = new Set(sitemap().map((entry) => entry.url));
    const routes = ['/changelog.json', '/roadmap.json'];
    for (const lang of getLanguages()) for (const page of ['changelog', 'roadmap']) {
      expect(urls.has(`https://fractalresonance.com/${lang}/${page}`)).toBe(true);
    }
    for (const route of [...routes, '/en/changelog', '/en/roadmap']) {
      expect(urls.has(`https://fractalresonance.com${route}`)).toBe(true);
      for (const file of ['llms.txt', 'agent.md', 'agent.json']) expect(fs.readFileSync(path.join('public', file), 'utf8')).toContain(route);
    }
    expect(validateProgramUpdates(process.cwd())).toEqual({ ok: true, errors: [] });
  }, 90_000);

  it('rejects invalid tracks/statuses, duplicate IDs, reversed dates, unsafe sources and dead local links', () => {
    const changelog = JSON.parse(JSON.stringify(getChangelog()));
    const roadmap = JSON.parse(JSON.stringify(getRoadmap()));
    changelog.entries[0].changes[0].tracks = ['Invented'];
    changelog.entries[1].date = '2027-01-02';
    changelog.entries[1].changes[0].id = changelog.entries[0].changes[0].id;
    changelog.entries[0].changes[0].links = [{ label: 'Unsafe', url: 'javascript:alert(1)' }, { label: 'Missing', url: '/en/papers/not-a-paper' }];
    roadmap.pillars[0].milestones[0].status = 'Established physical truth';
    const result = validateProgramUpdateObjects(changelog, roadmap);
    expect(result.ok).toBe(false);
    for (const issue of ['invalid tracks', 'reverse chronological', 'duplicate id', 'invalid source link', 'missing on-site destination', 'invalid status']) expect(result.errors.some((error) => error.includes(issue))).toBe(true);
  });
});
