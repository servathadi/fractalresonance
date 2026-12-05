import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import sitemap from '@/app/sitemap';
import * as content from '@/lib/content';

const fixture = (id: string, date?: string): content.ParsedContent => ({
  frontmatter: { id, title: id, date, status: 'published', lang: 'en' },
  body: '', raw: '',
});

beforeEach(() => {
  // Keep the corpus small while exercising all sitemap branches and real date logic.
  vi.spyOn(content, 'getLanguages').mockReturnValue(['en', 'fa']);
  for (const [name, id, date] of [
    ['getPapers', 'FRC-840-101', '2026-05-27'],
    ['getArticles', 'article', '2026-06-01'],
    ['getBooks', 'book', undefined],
    ['getBlogPosts', 'blog', 'invalid-date'],
    ['getTopics', 'topic', '2026-08-01'],
    ['getConcepts', 'concept', '2026-09-01'],
    ['getPeople', 'person', '2026-10-01'],
  ] as const) {
    vi.spyOn(content, name).mockReturnValue([fixture(id, date)]);
  }
  vi.spyOn(content, 'getAlternateLanguages').mockImplementation((type, id) => ({
    en: `https://fractalresonance.com/en/${type}/${id}`,
    fa: `https://fractalresonance.com/fa/${type}/${id}`,
  }));
  vi.spyOn(content, 'getStaticPageAlternates').mockReturnValue({ en: 'https://fractalresonance.com/en' });
  vi.spyOn(content, 'getAllTags').mockReturnValue(['coherence']);
  vi.spyOn(content, 'getContentsByTag').mockReturnValue([
    { type: 'paper', content: fixture('tagged-paper', '2026-07-01'), taxons: ['coherence'], epistemicStatus: 'primary' },
  ]);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Deterministic sitemap freshness (#91)', () => {
  it('produces identical complete output on repeated calls and different build timestamps', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const first = JSON.stringify(sitemap());
    expect(JSON.stringify(sitemap())).toBe(first);
    vi.setSystemTime(new Date('2036-12-31T23:59:59Z'));
    expect(JSON.stringify(sitemap())).toBe(first);
  });

  it('uses frontmatter dates for paper URLs and an English x-default homepage alternate', () => {
    const entries = sitemap();
    const paper = content.getPapers('en').find((item) => item.frontmatter.id === 'FRC-840-101')!;
    const entry = entries.find((item) => item.url.endsWith('/en/papers/FRC-840-101'))!;
    expect(new Date(entry.lastModified!).toISOString()).toBe(new Date(paper.frontmatter.date!).toISOString());
    expect(entries[0].alternates?.languages?.['x-default']).toBe('https://fractalresonance.com/en');
    expect(new Date(entries[0].lastModified!).toISOString()).toBe('2026-10-01T00:00:00.000Z');
    expect(entries.find((item) => item.url.endsWith('/en/books/book'))?.lastModified).toEqual(entries[0].lastModified);
    expect(entries.find((item) => item.url.endsWith('/en/blog/blog'))?.lastModified).toEqual(entries[0].lastModified);
    expect(entries.find((item) => item.url.endsWith('/en/tags/coherence'))?.lastModified).toEqual(new Date('2026-07-01'));
    for (const item of entries) expect(Number.isFinite(new Date(item.lastModified!).getTime()), item.url).toBe(true);
  });

  it('keeps the fixed fallback stable when content has no usable dates', () => {
    for (const name of ['getPapers', 'getArticles', 'getBooks', 'getBlogPosts', 'getTopics', 'getConcepts', 'getPeople', 'getAllTags'] as const) {
      vi.spyOn(content, name).mockReturnValue([]);
    }
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2040-01-01T00:00:00Z'));
    const first = sitemap();
    expect(first.length).toBeGreaterThan(0);
    expect(first.every((item) => new Date(item.lastModified!).toISOString() === '2026-07-28T00:00:00.000Z')).toBe(true);
    vi.setSystemTime(new Date('2050-01-01T00:00:00Z'));
    expect(sitemap()).toEqual(first);
  });
});
