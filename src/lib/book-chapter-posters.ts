import posters from './book-chapter-posters.json';

export interface BookChapterPoster {
  jpeg: string;
  webp: string;
  width: number;
  height: number;
  title: string;
  alt: string;
  /** Pinned to the verified 2026 source manifest; never re-encode the JPEG. */
  sha256: string;
}

const catalog: Record<string, Record<string, BookChapterPoster>> = posters;

/** The 2026 English editions alone have verified chapter posters. */
export function bookChapterPoster(lang: string, bookId: string, chapterSlug: string): BookChapterPoster | null {
  if (lang !== 'en' || !Object.hasOwn(catalog, bookId)) return null;
  const chapters = catalog[bookId];
  return Object.hasOwn(chapters, chapterSlug) ? chapters[chapterSlug] : null;
}
