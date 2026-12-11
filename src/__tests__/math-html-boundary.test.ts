import { expect, it } from 'vitest';
import { renderMarkdown } from '@/lib/markdown';

it('escapes protected TeX as text so inequalities cannot create HTML elements', () => {
  const source = '$0<r(1)<1$ and $$\\begin{aligned}a &<b\\end{aligned}$$';
  const html = renderMarkdown(source, 'en');
  expect(html).toContain('$0&lt;r(1)&lt;1$');
  expect(html).toContain('&amp;&lt;b');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  expect(doc.body.textContent).toBe(source);
  expect(doc.body.querySelectorAll('*')).toHaveLength(1);
});
