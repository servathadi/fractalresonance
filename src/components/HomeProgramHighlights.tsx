import Link from 'next/link';
import { getBook, getPaper } from '@/lib/content';
import { resolveCoverThumbnail } from '@/lib/cover-thumbnails';

function Cover({ cover }: { cover?: string }) {
  const src = resolveCoverThumbnail(cover);
  return src ? <img src={src} alt="" width={48} height={64} loading="lazy" decoding="async" className="w-12 h-16 object-cover border border-frc-blue/70 shrink-0" /> : null;
}

export function HomeProgramHighlights({ lang, ledgerCount }: { lang: string; ledgerCount: number }) {
  const openSystem = getBook('en', 'the-open-system');
  const formal = getPaper('en', 'FRC-830-006');
  const live = getPaper('en', 'FRC-841-100');
  return (
    <div lang="en">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-7">
        <section className="border-t border-frc-blue pt-5">
          <div className="flex gap-3 items-start mb-3">
            <Cover cover={formal?.frontmatter.cover} />
            <h2 className="text-base font-medium text-frc-text"><Link href="/en/papers/FRC-830-006" className="hover:text-frc-gold">Lean 4 formal core</Link></h2>
          </div>
          <p className="text-sm text-frc-text-dim leading-relaxed">FRC 830.006 v0.2 · Lean 4.36.0 · 7 challenges · 24 root + 13 Mathlib real-domain theorems · 0 sorry, 0 custom axioms. Pinned T1–T7 correspondence, live N8 drift checks and independent cross-family AI review completed. Zenodo DOI 10.5281/zenodo.24985849 live; human mathematical peer review and physical validation remain open.</p>
          <Link href="/en/papers/FRC-830-006" className="inline-block mt-3 text-sm text-frc-gold hover:underline">Inspect the proofs →</Link>
        </section>
        <section className="border-t border-frc-blue pt-5">
          <div className="flex gap-3 items-start mb-3">
            <Cover cover={live?.frontmatter.cover} />
            <h2 className="text-base font-medium text-frc-text"><Link href="/en/papers/FRC-841-101" className="hover:text-frc-gold">Live-system multi-agent coordination</Link></h2>
          </div>
          <p className="text-sm text-frc-text-dim leading-relaxed"><Link href="/en/papers/FRC-841-100" className="text-frc-gold hover:underline">FRC 841.100 v0.2</Link> & <Link href="/en/papers/FRC-841-101" className="text-frc-gold hover:underline">FRC 841.101</Link>: simulation baselines and 225 live flights. Three production negatives remain unresolved. <Link href="/en/papers/FRC-841-102" className="text-frc-gold hover:underline">FRC 841.102</Link> audits 150 merged changes: documentary gate receipts, not authenticated independent execution.</p>
        </section>
        <section className="border-t border-frc-blue pt-5">
          <div className="flex gap-3 items-start mb-3">
            <Cover cover={openSystem?.frontmatter.cover} />
            <h2 className="text-base font-medium text-frc-text"><Link href="/en/books/the-open-system" className="hover:text-frc-gold">The Open System v42</Link></h2>
          </div>
          <p className="text-sm text-frc-text-dim leading-relaxed">17 reading sections, including Appendix B — The Doubts: 55 objections. Philosophy in the Fractal Resonance Cognition register, separate from physical evidence.</p>
          <Link href="/en/books/the-open-system" className="inline-block mt-3 text-sm text-frc-gold hover:underline">Read the web edition →</Link>
          <Link href="/en/books/the-mind-in-the-coupling" className="block mt-2 text-sm text-frc-text-dim hover:text-frc-gold">The Mind in the Coupling →</Link>
        </section>
        <section className="border-t border-frc-blue pt-5">
          <h2 className="text-base font-medium text-frc-text mb-3"><Link href={`/${lang}/falsifications`} className="hover:text-frc-gold">Open falsification ledger</Link></h2>
          <p className="font-mono text-sm text-frc-gold tabular-nums mb-3">{ledgerCount} entries</p>
          <p className="text-sm text-frc-text-dim leading-relaxed">Closed negative gates, contradictions, mathematical obstructions, and demoted claims. Every outcome keeps its sources and scope boundary.</p>
          <Link href={`/${lang}/falsifications`} className="inline-block mt-3 text-sm text-frc-gold hover:underline">Inspect the negative results →</Link>
        </section>
      </div>
      <section aria-label="Featured active papers" className="mt-8 pt-6 border-t border-frc-blue/60">
        <div className="flex flex-wrap gap-x-6 gap-y-2 items-baseline mb-5">
          <h2 className="text-base font-medium text-frc-text">Active papers</h2>
          <Link href={`/${lang}/papers`} className="text-sm text-frc-gold hover:underline">Browse all papers →</Link>
        </div>
        <ul className="grid sm:grid-cols-3 gap-6">
          {[
            ['FRC-841-101', 'FRC 841.101', '225 live flights · 48 PRs · N1–N3 negative results'],
            ['FRC-566-031', 'FRC 566.031', 'Higher harmonics · null R2 gain · target leakage & erratum'],
            ['FRC-787-101', 'FRC 787.101', 'Quantum turbulence · Test Idea / Structural Analogy · open G0–G6 gates'],
          ].map(([id, title, scope]) => (
            <li key={id}>
              <Link href={`/en/papers/${id}`} className="flex gap-3 group">
                <Cover cover={getPaper('en', id)?.frontmatter.cover} />
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-frc-text group-hover:text-frc-gold">{title}</h3>
                  <p className="text-sm text-frc-text-dim leading-relaxed mt-1">{scope}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-frc-steel">Also in the corpus: <Link href="/en/papers/FRC-826-829" className="text-frc-gold hover:underline">FRC 826.829</Link> · <Link href="/en/papers/FRC-700-000" className="text-frc-gold hover:underline">FRC 700.000–007</Link> · <Link href="/en/papers/FRC-787-787" className="text-frc-gold hover:underline">FRC 787.787</Link>.</p>
      </section>
    </div>
  );
}
