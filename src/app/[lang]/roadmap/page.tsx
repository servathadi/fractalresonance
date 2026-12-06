import Link from 'next/link';
import type { Metadata } from 'next';
import { getLanguages, getStaticPageAlternates } from '@/lib/content';
import { generatePageMetadata } from '@/lib/metadata';
import { getRoadmap } from '@/lib/program-updates-data';
import { schemaCollectionPage } from '@/lib/schema';
import { SchemaScript } from '@/components/SchemaScript';
import { ProgramPageHeader } from '@/components/ProgramPageHeader';
import { RoadmapView } from '@/components/ProgramUpdates';

export function generateStaticParams() { return getLanguages().map((lang) => ({ lang })); }
interface Props { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const data = getRoadmap();
  return generatePageMetadata({ type: 'website', title: data.name, description: data.description, url: `/${lang}/roadmap`, lang }, getStaticPageAlternates('roadmap'));
}

export default async function RoadmapPage({ params }: Props) {
  const { lang } = await params;
  const data = getRoadmap();
  const url = `https://fractalresonance.com/${lang}/roadmap`;
  return (
    <div className="max-w-5xl mx-auto px-6 py-12 sm:py-16">
      <SchemaScript data={schemaCollectionPage(data.name, data.description, url, data.pillars.map((pillar) => ({ name: pillar.title, url: `${url}#${pillar.id}`, description: pillar.series })), 'en')} />
      <ProgramPageHeader title={data.name} description={data.description} updated={data.updated} json="/roadmap.json" lang={lang} />
      <p className="text-sm text-frc-text-dim mb-6" lang="en">New milestones receive permanent coordinates under the <Link href="/en/start-here#how-frc-numbers-work" className="text-frc-gold hover:underline">FRC numbering law</Link>. Outside the living 100.xxx core, a new concept receives a new number.</p>
      <RoadmapView data={data} />
    </div>
  );
}
