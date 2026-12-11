import downloads from './book-downloads.json';

/** Only advertise a twin when an export exists in the page's own language. */
export function bookDistribution(lang: string, id: string) {
  if (lang !== 'en' || !Object.hasOwn(downloads, id)) return null;
  return {
    markdown: `/book-text/${id}.md`,
    argumentMap: `/book-text/${id}-map.md`,
    pdf: `/book-pdfs/${id}.pdf`,
    chapterMarkdown: (slug: string) => `/book-text/${id}/${slug}.md`,
  };
}
