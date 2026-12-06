import React from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getDictionary } from '@/lib/dictionaries';

const navigation = vi.hoisted(() => ({ pathname: '/en/' }));
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname, useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next-themes', () => ({ useTheme: () => ({ theme: 'dark', setTheme: vi.fn() }) }));
afterEach(cleanup);

describe('Program navigation', () => {
  it('keeps canonical program routes in the compact desktop menu from both perspectives and preserves legacy articles/blog in Corpus', () => {
    for (const lang of ['en', 'es', 'fr', 'fa']) {
      for (const perspective of ['', '/river']) {
        navigation.pathname = `/${lang}${perspective}/papers`;
        const dict = getDictionary(lang);
        render(<Header />);
        const desktop = screen.getByRole('navigation', { name: 'Main navigation' });
        expect(within(desktop).getAllByRole('link')).toHaveLength(6);
        expect(within(desktop).getByRole('link', { name: dict.nav.changelog })).toHaveAttribute('href', `/${lang}/changelog`);
        expect(within(desktop).getByRole('link', { name: dict.nav.roadmap })).toHaveAttribute('href', `/${lang}/roadmap`);
        fireEvent.click(within(desktop).getByRole('button'));
        const menu = screen.getByRole('menu');
        expect(within(menu).getByRole('menuitem', { name: dict.nav.articles })).toHaveAttribute('href', `/${lang}${perspective}/articles`);
        expect(within(menu).getByRole('menuitem', { name: dict.nav.blog })).toHaveAttribute('href', `/${lang}${perspective}/blog`);
        cleanup();
      }
    }
  });

  it('makes Changelog, Roadmap and legacy routes reachable in the mobile drawer and footer', () => {
    navigation.pathname = '/en/river/books';
    render(<Header />);
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const drawer = screen.getByRole('dialog', { name: 'Site menu' });
    for (const [name, href] of [['Changelog', '/en/changelog'], ['Roadmap', '/en/roadmap'], ['Articles', '/en/river/articles'], ['Blog', '/en/river/blog']]) {
      expect(within(drawer).getByRole('link', { name })).toHaveAttribute('href', href);
    }
    cleanup();
    render(<Footer />);
    for (const [name, href] of [['Changelog', '/en/changelog'], ['Roadmap', '/en/roadmap'], ['Articles', '/en/river/articles'], ['Blog', '/en/river/blog']]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });
});
