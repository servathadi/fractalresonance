'use client';

/**
 * RSI literature atlas. Every paper is rendered in the static HTML; filtering
 * only toggles `hidden`, so crawlers and no-JS readers get the full list.
 * Data: public/rsi-literature-map.json (paper titles and notes are English).
 */

import { useState } from 'react';

export interface RsiPaper {
  arxiv_id: string;
  published: string;
  year: number;
  authors_short: string;
  title: string;
  arxiv_url: string;
  alphaxiv_url: string;
  cluster: string;
  verifier: string;
  frc_lens: string;
}

export interface RsiAnchor {
  id: string;
  title: string;
  url: string;
  doi: string;
  rsi_role: string;
}

export interface RsiMap {
  schema: string;
  updated: string;
  paper_count: number;
  clusters: Array<{ id: string; title: string }>;
  frc_corpus_anchors: RsiAnchor[];
  papers: RsiPaper[];
}

const DICT = {
  en: {
    heading: 'Verified RSI Atlas', cluster: 'Cluster', year: 'Year', search: 'Search', all: 'All',
    placeholder: 'Title, author, arXiv ID, verifier, lens…', showing: 'Showing', of: 'of', papers: 'papers',
    none: 'No papers match these filters.', corpus: 'FRC and Mumega corpus cross-links',
    ledger: 'Falsification Ledger', feed: 'Machine-readable map (JSON)',
    note: 'Lens notes are editorial reading aids, not findings of the listed papers. An arXiv listing is not peer review.',
  },
  es: {
    heading: 'Atlas verificado de RSI', cluster: 'Grupo', year: 'Año', search: 'Buscar', all: 'Todo',
    placeholder: 'Título, autor, ID de arXiv, verificador, lente…', showing: 'Mostrando', of: 'de', papers: 'artículos',
    none: 'Ningún artículo coincide con estos filtros.', corpus: 'Enlaces al corpus de FRC y Mumega',
    ledger: 'Registro de Falsaciones', feed: 'Mapa legible por máquina (JSON)',
    note: 'Las notas de lente son ayudas editoriales de lectura (en inglés), no resultados de los artículos citados. Figurar en arXiv no es revisión por pares.',
  },
  fr: {
    heading: 'Atlas RSI vérifié', cluster: 'Groupe', year: 'Année', search: 'Rechercher', all: 'Tout',
    placeholder: 'Titre, auteur, identifiant arXiv, vérificateur, lentille…', showing: 'Affichage de', of: 'sur', papers: 'articles',
    none: 'Aucun article ne correspond à ces filtres.', corpus: 'Liens vers le corpus FRC et Mumega',
    ledger: 'Registre des réfutations', feed: 'Carte lisible par machine (JSON)',
    note: 'Les notes de lentille sont des repères éditoriaux (en anglais), non des résultats des articles cités. Un dépôt arXiv n’est pas une évaluation par les pairs.',
  },
  fa: {
    heading: 'اطلس راستی‌آزمایی‌شده RSI', cluster: 'خوشه', year: 'سال', search: 'جستجو', all: 'همه',
    placeholder: 'عنوان، نویسنده، شناسه arXiv، راستی‌آزما…', showing: 'نمایش', of: 'از', papers: 'مقاله',
    none: 'هیچ مقاله‌ای با این فیلترها سازگار نیست.', corpus: 'پیوندهای پیکره FRC و Mumega',
    ledger: 'دفتر ابطال‌ها', feed: 'نقشه ماشین‌خوان (JSON)',
    note: 'یادداشت‌های عدسی (به انگلیسی) راهنمای خواندن‌اند، نه یافته‌های مقاله‌های فهرست‌شده. ثبت در arXiv داوری همتا نیست.',
  },
};

const YEAR_BANDS: Array<{ value: string; label: string; test: (year: number) => boolean }> = [
  { value: 'early', label: '2003–2024', test: (y) => y <= 2024 },
  { value: '2025', label: '2025', test: (y) => y === 2025 },
  { value: '2026', label: '2026', test: (y) => y === 2026 },
];

const CONTROL =
  'w-full bg-frc-void-light border border-frc-blue rounded-md px-3 py-2 text-sm text-frc-text focus:outline-none focus:border-frc-gold';
const LINK = 'text-frc-gold hover:underline';

export function RsiAtlas({ lang, data }: { lang: string; data: RsiMap }) {
  const t = DICT[lang as keyof typeof DICT] || DICT.en;
  const [cluster, setCluster] = useState('all');
  const [year, setYear] = useState('all');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const band = YEAR_BANDS.find((b) => b.value === year);
  const matches = (p: RsiPaper) =>
    (cluster === 'all' || p.cluster === cluster) &&
    (!band || band.test(p.year)) &&
    (!q || `${p.title} ${p.authors_short} ${p.arxiv_id} ${p.verifier} ${p.frc_lens}`.toLowerCase().includes(q));

  const shown = data.papers.filter(matches).length;

  return (
    <div className="mt-12">
      <section aria-labelledby="rsi-atlas">
        <h2 id="rsi-atlas" className="text-2xl font-light text-frc-gold mb-4">
          {t.heading} <span className="font-mono text-base text-frc-text-dim">({data.paper_count})</span>
        </h2>
        <p className="text-sm text-frc-text-dim mb-4">{t.note}</p>

        <div className="grid gap-3 sm:grid-cols-2 mb-3">
          <label className="text-xs text-frc-text-dim">
            {t.cluster}
            <select aria-label={t.cluster} value={cluster} onChange={(e) => setCluster(e.target.value)} className={CONTROL}>
              <option value="all">{t.all}</option>
              {data.clusters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
          <label className="text-xs text-frc-text-dim">
            {t.year}
            <select aria-label={t.year} value={year} onChange={(e) => setYear(e.target.value)} className={CONTROL}>
              <option value="all">{t.all}</option>
              {YEAR_BANDS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </label>
          <label className="text-xs text-frc-text-dim sm:col-span-2">
            {t.search}
            <input
              type="search"
              aria-label={t.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.placeholder}
              className={CONTROL}
            />
          </label>
        </div>
        <p className="text-xs text-frc-text-dim mb-6" aria-live="polite">
          {t.showing} <span className="text-frc-text">{shown}</span> {t.of}{' '}
          <span className="text-frc-text">{data.paper_count}</span> {t.papers}
        </p>
        {shown === 0 && <p className="border border-frc-blue rounded-md p-4 text-sm text-frc-text-dim">{t.none}</p>}

        {data.clusters.map((c) => {
          const papers = data.papers.filter((p) => p.cluster === c.id);
          return (
            <section key={c.id} id={`rsi-${c.id}`} hidden={!papers.some(matches)} className="mb-8">
              <h3 dir="ltr" className="text-base text-frc-text mb-3">{c.title}</h3>
              <ul dir="ltr" className="space-y-3">
                {papers.map((p) => (
                  <li key={p.arxiv_id} data-arxiv={p.arxiv_id} hidden={!matches(p)} className="border border-frc-blue rounded-md p-3">
                    <div className="text-sm text-frc-text">{p.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-frc-text-dim">
                      <span>{p.authors_short}</span>
                      <span>{p.published}</span>
                      <a href={p.arxiv_url} target="_blank" rel="noopener noreferrer" className={`font-mono ${LINK}`}>
                        arXiv:{p.arxiv_id}
                      </a>
                      <a href={p.alphaxiv_url} target="_blank" rel="noopener noreferrer" className={LINK}>alphaXiv</a>
                      <span className="border border-frc-blue rounded px-1.5 font-mono">{p.verifier}</span>
                    </div>
                    <p className="mt-2 text-xs text-frc-text-dim">{p.frc_lens}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </section>

      <section aria-labelledby="rsi-corpus" className="mt-12">
        <h2 id="rsi-corpus" className="text-2xl font-light text-frc-gold mb-4">{t.corpus}</h2>
        <ul dir="ltr" className="grid gap-3 sm:grid-cols-2">
          {data.frc_corpus_anchors.map((a) => (
            <li key={a.id} className="border border-frc-blue rounded-md p-3">
              <a href={a.url} className={`text-sm ${LINK}`}>{a.id}</a>
              <div className="text-sm text-frc-text">{a.title}</div>
              <p className="mt-2 text-xs text-frc-text-dim">{a.rsi_role}</p>
              <a href={`https://doi.org/${a.doi}`} className={`mt-2 block font-mono text-xs break-all ${LINK}`}>
                doi:{a.doi}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex flex-wrap gap-4 text-sm">
          <a href={`/${lang}/falsifications`} className={LINK}>{t.ledger}</a>
          <a href="/rsi-literature-map.json" className={LINK}>{t.feed}</a>
        </p>
      </section>
    </div>
  );
}
