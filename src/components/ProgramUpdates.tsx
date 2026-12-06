'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CHANGELOG_TRACKS, ROADMAP_STATUSES, type Changelog, type ChangelogTrack, type ProgramLink, type Roadmap, type RoadmapStatus } from '@/lib/program-updates';

const STATUS_STYLE: Record<RoadmapStatus, string> = {
  'Verified / Shipped': 'border-frc-gold text-frc-gold',
  'Active Next': 'border-frc-blue-light text-frc-text',
  'Open Physical Gate': 'border-frc-steel text-frc-text-dim',
  'Closed Negative': 'border-frc-gold/70 text-frc-gold-light',
};
const SELECT_STYLE = 'bg-frc-void border border-frc-blue px-3 py-2 text-sm text-frc-text max-w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-frc-gold focus-visible:outline-offset-2';

function SourceLinks({ links }: { links: ProgramLink[] }) {
  return (
    <ul aria-label="Sources and reading" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
      {links.map((link) => (
        <li key={link.url} className="min-w-0 max-w-full">
          <Link href={link.url} className="text-frc-gold hover:underline break-words">{link.label}</Link>
        </li>
      ))}
    </ul>
  );
}

export function ChangelogView({ data }: { data: Changelog }) {
  const [track, setTrack] = useState<ChangelogTrack | 'All'>('All');
  const entries = data.entries.map((entry) => ({
    ...entry, changes: entry.changes.filter((change) => track === 'All' || change.tracks.includes(track)),
  })).filter((entry) => entry.changes.length > 0);
  const count = entries.reduce((total, entry) => total + entry.changes.length, 0);
  return (
    <section lang="en" aria-label="Program changelog">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-frc-blue py-4 mb-8">
        <label htmlFor="changelog-track" className="text-sm text-frc-text">Filter by track</label>
        <select id="changelog-track" value={track} onChange={(e) => setTrack(e.target.value as ChangelogTrack | 'All')} className={SELECT_STYLE}>
          {['All', ...CHANGELOG_TRACKS].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <p role="status" className="text-sm text-frc-steel tabular-nums">{count} milestones · {entries.length} dates</p>
      </div>
      {entries.map((entry) => (
        <section key={entry.id} aria-labelledby={`date-${entry.id}`} className="mb-12">
          <div className="grid sm:grid-cols-[8rem_1fr] gap-x-6 gap-y-2 border-b border-frc-blue pb-4">
            <time dateTime={entry.date} className="font-mono text-sm text-frc-steel tabular-nums">{entry.date}</time>
            <h2 id={`date-${entry.id}`} className="text-xl font-medium text-frc-text leading-snug tracking-tight">{entry.title}</h2>
          </div>
          <div className="sm:ms-[9.5rem] divide-y divide-frc-blue/60">
            {entry.changes.map((change) => (
              <article key={change.id} id={change.id} className="py-6">
                <h3 className="text-lg font-medium text-frc-text leading-snug">{change.title}</h3>
                <p className="text-xs text-frc-steel mt-2">{change.tracks.join(' · ')}</p>
                <p className="text-[0.9375rem] text-frc-text-dim leading-relaxed mt-3 max-w-[70ch]">{change.summary}</p>
                <SourceLinks links={change.links} />
              </article>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}

export function RoadmapView({ data }: { data: Roadmap }) {
  const [status, setStatus] = useState<RoadmapStatus | 'All'>('All');
  const pillars = data.pillars.map((pillar) => ({
    ...pillar, milestones: pillar.milestones.filter((item) => status === 'All' || item.status === status),
  })).filter((pillar) => pillar.milestones.length > 0);
  return (
    <section lang="en" aria-label="Research roadmap">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-frc-blue py-4 mb-4">
        <label htmlFor="roadmap-status" className="text-sm text-frc-text">Filter by status</label>
        <select id="roadmap-status" value={status} onChange={(e) => setStatus(e.target.value as RoadmapStatus | 'All')} className={SELECT_STYLE}>
          {['All', ...ROADMAP_STATUSES].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <p role="status" className="text-sm text-frc-steel tabular-nums">{pillars.reduce((sum, p) => sum + p.milestones.length, 0)} milestones</p>
      </div>
      <p className="text-sm text-frc-steel mb-8">Active next means planned work with no promised dates. Verified / Shipped refers to the stated artifact and scope; physical gates remain open.</p>
      {pillars.map((pillar) => (
        <section key={pillar.id} id={pillar.id} aria-labelledby={`pillar-${pillar.id}`} className="mb-12">
          <header className="border-b border-frc-blue pb-4">
            <h2 id={`pillar-${pillar.id}`} className="text-2xl font-light text-frc-gold tracking-tight">{pillar.title}</h2>
            <p className="text-sm text-frc-steel mt-2">{pillar.series}</p>
          </header>
          <div className="divide-y divide-frc-blue/60">
            {pillar.milestones.map((item) => (
              <article key={item.id} id={item.id} className="py-6 grid sm:grid-cols-[10rem_1fr] gap-x-6 gap-y-3">
                <div><span className={`inline-block border-s-2 ps-3 text-sm font-medium ${STATUS_STYLE[item.status]}`}>{item.status}</span></div>
                <div className="min-w-0">
                  <h3 className="text-lg font-medium text-frc-text leading-snug">{item.title}</h3>
                  <p className="text-[0.9375rem] text-frc-text-dim leading-relaxed mt-3 max-w-[70ch]">{item.description}</p>
                  <SourceLinks links={item.links} />
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
