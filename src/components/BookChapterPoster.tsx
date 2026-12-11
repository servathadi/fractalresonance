import type { BookChapterPoster as Poster } from '@/lib/book-chapter-posters';

export function BookChapterPoster({ poster }: { poster: Poster }) {
  return (
    <figure className="mx-auto mb-12 w-full max-w-[400px] bg-frc-void">
      <picture>
        <source srcSet={poster.webp} type="image/webp" />
        <img
          src={poster.jpeg}
          width={poster.width}
          height={poster.height}
          alt={poster.alt}
          decoding="async"
          className="block h-auto w-full"
        />
      </picture>
      <figcaption className="mt-3 text-center text-xs leading-relaxed text-frc-text-dim">
        <span className="block">{poster.title} · 2026</span>
        <a href={poster.jpeg} download className="mt-1 inline-block text-frc-gold hover:underline">
          Download poster (JPG)
        </a>
      </figcaption>
    </figure>
  );
}
