import Link from 'next/link';

export function ProgramPageHeader({ title, description, updated, json, lang }: {
  title: string; description: string; updated: string; json: string; lang: string;
}) {
  return (
    <header className="mb-7" lang="en">
      <h1 className="text-3xl sm:text-4xl font-light text-frc-gold tracking-tight leading-tight mb-4">{title}</h1>
      <p className="text-base text-frc-text-dim leading-relaxed max-w-[70ch]">{description}</p>
      {lang !== 'en' && <p className="text-sm text-frc-steel mt-2">Research records are maintained in English; source links lead to the canonical editions.</p>}
      <div className="flex flex-wrap gap-x-6 gap-y-2 mt-5 text-sm">
        <span className="text-frc-steel">Updated <time dateTime={updated} className="tabular-nums">{updated}</time></span>
        <a href={json} className="text-frc-gold hover:underline">Download JSON →</a>
        <Link href={`/${lang}/changelog`} className="text-frc-text-dim hover:text-frc-gold">Changelog</Link>
        <Link href={`/${lang}/roadmap`} className="text-frc-text-dim hover:text-frc-gold">Roadmap</Link>
      </div>
    </header>
  );
}
