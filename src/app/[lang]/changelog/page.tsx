import type { Metadata } from 'next';
import { getLanguages, getStaticPageAlternates } from '@/lib/content';
import { generatePageMetadata } from '@/lib/metadata';
import { getChangelog } from '@/lib/program-updates-data';
import { schemaCollectionPage } from '@/lib/schema';
import { SchemaScript } from '@/components/SchemaScript';
import { ProgramPageHeader } from '@/components/ProgramPageHeader';
import { ChangelogView } from '@/components/ProgramUpdates';

export function generateStaticParams() { return getLanguages().map((lang) => ({ lang })); }
interface Props { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const data = getChangelog();
  return generatePageMetadata({ type: 'website', title: data.name, description: data.description, url: `/${lang}/changelog`, lang }, getStaticPageAlternates('changelog'));
}

export default async function ChangelogPage({ params }: Props) {
  const { lang } = await params;
  const data = getChangelog();
  const url = `https://fractalresonance.com/${lang}/changelog`;
  return (
    <div className="max-w-5xl mx-auto px-6 py-12 sm:py-16">
      <SchemaScript data={schemaCollectionPage(data.name, data.description, url, data.entries.flatMap((entry) => entry.changes.map((change) => ({ name: change.title, url: `${url}#${change.id}`, description: change.summary }))), 'en')} />
      <ProgramPageHeader title={data.name} description={data.description} updated={data.updated} json="/changelog.json" lang={lang} />
      <ChangelogView data={data} />
    </div>
  );
}
