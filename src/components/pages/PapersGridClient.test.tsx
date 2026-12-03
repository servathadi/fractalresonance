import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PapersGridClient, type PapersGridItem } from './PapersGridClient';

let searchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/papers',
  useSearchParams: () => searchParams,
}));

afterEach(() => {
  searchParams = new URLSearchParams();
});

const item = (
  id: string,
  title: string,
  canonStatus: PapersGridItem['canonStatus'],
  extra: Partial<PapersGridItem> = {},
): PapersGridItem => ({
  id,
  title,
  canonStatus,
  href: `/en/papers/${id}`,
  tags: [],
  series: id.startsWith('FRC-100') ? '100' : id.startsWith('FRC-700') ? '700' : '800',
  ...extra,
});

function cardFor(title: string): HTMLElement {
  const link = screen.getByRole('heading', { level: 3, name: title }).closest('a');
  if (!link) throw new Error(`No card link for ${title}`);
  return link;
}

describe('PapersGridClient', () => {
  it('defaults to current research and exposes a shareable full-library route', () => {
    render(
      <PapersGridClient
        items={[
          item('FRC-821-100', 'Development history', 'archive'),
          item('FRC-840-101', 'Open boundary', 'frontier'),
          item('FRC-100-002', 'Current foundation', 'living-core'),
        ]}
      />,
    );

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Living core1',
      'Frontier1',
    ]);

    expect(screen.getByRole('link', { name: 'Full library' })).toHaveAttribute('href', '/en/papers?scope=all');
  });

  it('renders portrait cover posters as cropped 2:3 thumbnails without duplicating the link name', () => {
    render(
      <PapersGridClient
        items={[
          item('FRC-700-000', 'Threshold entry', 'framework', {
            cover: '/media/en/papers/FRC-700-000/cover.png',
            thumbnail: '/media/en/papers/FRC-700-000/cover-thumb.webp',
          }),
        ]}
      />,
    );

    const card = cardFor('Threshold entry');
    const img = within(card).getByTestId('paper-cover');
    expect(img).toHaveAttribute('src', '/media/en/papers/FRC-700-000/cover-thumb.webp');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('decoding', 'async');
    expect(img).toHaveAttribute('width', '240');
    expect(img).toHaveAttribute('height', '358');
    expect(img).toHaveAttribute('data-cover-fit', 'cover');
    expect(img.className).toContain('object-cover');
    expect(img.parentElement?.className).toContain('aspect-[2/3]');
    expect(img.parentElement?.className).toContain('border-frc-blue/70');
    expect(card.className).toContain('sm:grid-cols-[88px_minmax(0,1fr)_auto]');
    // The decorative thumbnail must not change the card's accessible name.
    expect(screen.getByRole('link', { name: /Threshold entry/ })).toBe(card);
  });

  it('letterboxes landscape summary cards instead of cropping them', () => {
    render(
      <PapersGridClient
        items={[
          item('FRC-830-001', 'Reciprocity mathematics', 'frontier', {
            cover: '/media/en/papers/FRC-830-001/summary.png',
            thumbnail: '/media/en/papers/FRC-830-001/summary-thumb.webp',
          }),
        ]}
      />,
    );

    const img = within(cardFor('Reciprocity mathematics')).getByTestId('paper-cover');
    expect(img).toHaveAttribute('src', '/media/en/papers/FRC-830-001/summary-thumb.webp');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('decoding', 'async');
    expect(img).toHaveAttribute('width', '320');
    expect(img).toHaveAttribute('height', '180');
    expect(img).toHaveAttribute('data-cover-fit', 'contain');
    expect(img.className).toContain('object-contain');
    expect(img.className).not.toContain('object-cover');
  });

  it('shows a quiet monogram tile for archived papers without a cover', () => {
    searchParams = new URLSearchParams('scope=archive');
    render(<PapersGridClient items={[item('FRC-16D-001', 'Retired vector', 'archive')]} />);

    const card = cardFor('Retired vector');
    expect(within(card).queryByTestId('paper-cover')).toBeNull();
    const fallback = within(card).getByTestId('paper-cover-fallback');
    expect(fallback).toHaveAttribute('aria-hidden', 'true');
    expect(fallback.className).toContain('aspect-[2/3]');
    expect(fallback.className).toContain('font-mono');
    expect(fallback).toHaveTextContent('FRC');
    expect(fallback).toHaveTextContent('16D.001');
  });

  it('preserves summary framing when only the WebP thumbnail is supplied', () => {
    render(<PapersGridClient items={[item('FRC-830-001', 'Summary only', 'frontier', {
      thumbnail: '/media/en/papers/FRC-830-001/summary-thumb.webp',
    })]} />);
    expect(within(cardFor('Summary only')).getByTestId('paper-cover')).toHaveAttribute('data-cover-fit', 'contain');
  });

  it('falls back to the original cover when a thumbnail is unavailable', () => {
    render(<PapersGridClient items={[item('FRC-100-001', 'Original cover', 'living-core', {
      cover: '/media/en/papers/FRC-100-001/cover.png',
    })]} />);
    const img = within(cardFor('Original cover')).getByTestId('paper-cover');
    expect(img).toHaveAttribute('src', '/media/en/papers/FRC-100-001/cover.png');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('decoding', 'async');
  });

  it('labels the 700 series as the active Threshold Series that replaced the retired 16D framing', () => {
    render(
      <PapersGridClient
        items={[item('FRC-700-001', 'Threshold paper', 'framework', { cover: '/media/en/papers/FRC-700-001/cover.png' })]}
      />,
    );

    const heading = screen.getByRole('heading', { level: 2, name: /Threshold Series/ });
    const description = heading.parentElement?.querySelector('p')?.textContent || '';
    expect(description).toContain('FRC 700.000–007');
    expect(description).toContain('retired 16D');
    expect(description).toContain('not primary physical evidence');

    const filter = screen.getByRole('link', { name: '700 · Threshold' });
    expect(filter).toHaveAttribute('href', '/en/papers?series=700');
    expect(filter).toHaveAttribute('title', expect.stringContaining('FRC 700.000–007 Threshold Series'));
  });

  it('keeps cover thumbnails in localized (RTL) paper lists', () => {
    render(
      <PapersGridClient
        lang="fa"
        items={[item('FRC-100-001', 'چارچوب', 'living-core', { cover: '/media/en/papers/FRC-100-001/cover.png' })]}
      />,
    );

    expect(within(cardFor('چارچوب')).getByTestId('paper-cover')).toHaveAttribute(
      'src',
      '/media/en/papers/FRC-100-001/cover.png',
    );
  });
});
