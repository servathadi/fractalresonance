import React, { act } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { MarkdownContent } from '@/components/MarkdownContent';
import { renderMarkdown } from '@/lib/markdown';
import { getBook, getBookChapters, getPaper, getBlogPosts } from '@/lib/content';
import renderMathInElement from 'katex/contrib/auto-render';

describe('MarkdownContent without JavaScript', () => {
  it.each([
    '<p>$a &lt; b$</p>', '<p>$a &gt; b$</p>', '<p>$a &#60; b$</p>',
    '<p>$$\\begin{aligned}a &amp;= b\\end{aligned}$$</p>',
  ])('renders entity-containing math as one coalesced text node: %s', (html) => {
    const markup = renderToString(<MarkdownContent html={html} />);
    const doc = new DOMParser().parseFromString(markup, 'text/html');
    expect(doc.querySelectorAll('.katex')).toHaveLength(1);
    expect(doc.querySelectorAll('.katex-error')).toHaveLength(0);
  });

  it('exports sanitized semantic prose, tables, lists and accessible math on first render', () => {
    const html = '<h1 id="title">Title</h1><p>Readable prose $x^2$.</p>'
      + '<blockquote>A quotation</blockquote><ul><li>A list</li></ul>'
      + '<table><tr><th>Column</th></tr><tr><td>Value</td></tr></table>'
      + '<p>$$\\frac{a}{b}$$</p><script>alert(1)</script><img src="x" onerror="alert(1)">';
    const markup = renderToString(<MarkdownContent html={html} />);
    const doc = new DOMParser().parseFromString(markup, 'text/html');
    const body = doc.querySelector('.markdown-content')!;
    expect(body.querySelector('p')?.textContent).toContain('Readable prose');
    expect(body.querySelector('h2')?.id).toBe('title');
    expect(body.querySelector('blockquote')?.textContent).toBe('A quotation');
    expect(body.querySelector('li')?.textContent).toBe('A list');
    expect(body.querySelector('td')?.textContent).toBe('Value');
    expect(body.querySelectorAll('math')).toHaveLength(2);
    expect(body.querySelectorAll('.katex-display')).toHaveLength(1);
    expect(body.querySelector('script, [onerror]')).toBeNull();
  });

  it('keeps code literal and rejects untrusted TeX HTML commands', () => {
    const markup = renderToString(<MarkdownContent html={'<pre><code>$x$</code></pre><code>$y$</code><p>$\\href{javascript:alert(1)}{bad}$</p>'} />);
    const doc = new DOMParser().parseFromString(markup, 'text/html');
    expect(doc.querySelector('pre code')?.textContent).toBe('$x$');
    expect(doc.querySelector('code .katex')).toBeNull();
    expect(doc.querySelector('a[href^="javascript:"]')).toBeNull();
  });

  it.each([
    '<p onclick="alert(1)">$a &lt; b$</p><a href="javascript:alert(1)">bad</a>',
    '<p>$\\href{javascript:alert(1)}{x}$ $\\url{javascript:alert(2)}$</p>',
    '<p>$\\htmlClass{evil}{x}$ $\\htmlStyle{color:red}{x}$ $\\htmlData{a=b}{x}$ $\\includegraphics{x.png}$</p>',
    '<p>$\\text{&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;}$</p>',
    '<math><mi>x</mi></math><svg><script>alert(1)</script></svg>',
    '<p><img src="x" onerror="alert(1)"><br>$a &gt; b$</p><hr><pre><span>$literal$</span></pre><code>$also_literal$</code>',
  ])('preserves sanitization and untrusted-TeX protections after coalescing: %s', (html) => {
    const doc = new DOMParser().parseFromString(renderToString(<MarkdownContent html={html} />), 'text/html');
    expect(doc.querySelector('script, .evil, [href^="javascript:"], [src^="javascript:"]')).toBeNull();
    expect([...doc.querySelectorAll('*')].flatMap((element) => [...element.attributes]).filter((attribute) => /^on/i.test(attribute.name))).toEqual([]);
    expect(doc.querySelector('pre .katex, code .katex')).toBeNull();
    if (html.includes('$literal$')) expect(doc.querySelector('pre')?.textContent).toBe('$literal$');
  });

  it.each(['the-open-system', 'the-mind-in-the-coupling'])('renders every chapter of %s before hydration', (id) => {
    for (const chapter of getBookChapters('en', id)) {
      const markup = renderToString(<MarkdownContent html={renderMarkdown(chapter.body, 'en')} />);
      const doc = new DOMParser().parseFromString(markup, 'text/html');
      expect(doc.querySelector('.markdown-content')?.textContent?.length, chapter.filename).toBeGreaterThan(100);
    }
  });

  it('renders papers and blog prose through the same server path', () => {
    const bodies = [getPaper('en', 'FRC-650-001')!.body, getPaper('en', 'FRC-566-001')!.body, getBlogPosts('en')[0].body];
    for (const body of bodies) {
      expect(renderToString(<MarkdownContent html={renderMarkdown(body, 'en')} />)).toContain('<p>');
    }
  });

  it('preserves the existing KaTeX output and complete prose across books, papers and blogs', () => {
    const bodies = [
      ...['the-open-system', 'the-mind-in-the-coupling'].flatMap((id) => getBookChapters('en', id).map((chapter) => chapter.body)),
      getPaper('en', 'FRC-650-001')!.body, getPaper('en', 'FRC-566-001')!.body,
      ...getBlogPosts('en').map((post) => post.body),
    ];
    for (const body of bodies) {
      const html = renderMarkdown(body, 'en');
      const reference = document.createElement('div');
      reference.innerHTML = html;
      renderMathInElement(reference, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
        throwOnError: false, strict: false,
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
      });
      const actual = document.createElement('div');
      actual.innerHTML = renderToString(<MarkdownContent html={html} />);
      const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
      expect(normalize(actual.textContent || '')).toBe(normalize(reference.textContent || ''));
      // KaTeX's DOM builder emits spacing as text while renderToString wraps
      // the same space in mtext. Compare the mathematical tree modulo that.
      const mathTrees = (el: HTMLElement) => [...el.querySelectorAll('.katex-mathml')]
        .map((node) => node.innerHTML.replace(/<mtext>([\s\u200b\u2060-\u2064]*)<\/mtext>/g, '$1'));
      expect(mathTrees(actual)).toEqual(mathTrees(reference));
      const visualTrees = (el: HTMLElement) => [...el.querySelectorAll('.katex-html')].map((node) => {
        const copy = node.cloneNode(true) as HTMLElement;
        // The DOM and string KaTeX backends serialize CSS whitespace and
        // attribute order differently. Normalize those, preserving layout.
        for (const child of [copy, ...copy.querySelectorAll<HTMLElement>('*')]) {
          if (child.getAttribute('class') === '') child.removeAttribute('class');
          if (child.namespaceURI === 'http://www.w3.org/2000/svg') child.removeAttribute('xmlns');
          if (child.hasAttribute('style')) child.setAttribute('style', child.style.cssText);
          if (child.getAttribute('style') === '') child.removeAttribute('style');
          const attributes = [...child.attributes].map((attr) => [attr.name, attr.value]).sort(([a], [b]) => a.localeCompare(b));
          for (const attr of [...child.attributes]) child.removeAttribute(attr.name);
          for (const [name, value] of attributes) child.setAttribute(name, value);
        }
        return copy.outerHTML;
      });
      expect(visualTrees(actual)).toEqual(visualTrees(reference));
      expect(actual.querySelectorAll('.katex-display').length).toBe(reference.querySelectorAll('.katex-display').length);
      expect(actual.querySelectorAll('.katex-error').length).toBe(reference.querySelectorAll('.katex-error').length);
    }
  }, 30000);

  it('hydrates identical prose and math without recoverable errors or warnings, then updates props', async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const errors: unknown[] = [];
    const consoleError = vi.spyOn(console, 'error').mockImplementation((...args) => errors.push(args));
    const container = document.createElement('div');
    document.body.appendChild(container);
    const html = '<h2>Heading</h2><p>Same $k^*$ and $$C + H = 0$$; $a &lt; b$ and $a &gt; b$.</p><code>$literal$</code>';
    container.innerHTML = renderToString(<MarkdownContent html={html} />);
    const before = container.innerHTML;
    let root: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => { root = hydrateRoot(container, <MarkdownContent html={html} />, { onRecoverableError: (e) => errors.push(e) }); });
      expect(container.innerHTML).toBe(before);
      expect(errors).toEqual([]);
      await act(async () => { root.render(<MarkdownContent html="<p>New $z$.</p>" />); });
      expect(container.querySelector('p')?.textContent).toContain('New');
      expect(container.querySelectorAll('.katex')).toHaveLength(1);
      expect(errors).toEqual([]);
    } finally {
      await act(async () => { root!.unmount(); });
      container.remove();
      consoleError.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it.each([
    ['overture', () => getBookChapters('en', 'the-open-system')[0].body],
    ['chapter-1', () => getBookChapters('en', 'the-open-system')[1].body],
    ['open-system', () => getBook('en', 'the-open-system')!.body],
    ['mind-in-the-coupling', () => getBook('en', 'the-mind-in-the-coupling')!.body],
    ['FRC-650-001', () => getPaper('en', 'FRC-650-001')!.body],
    ['FRC-566-001', () => getPaper('en', 'FRC-566-001')!.body],
  ] as const)('hydrates complete real content without mismatches: %s', async (_name, body) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const errors: unknown[] = [];
    const consoleError = vi.spyOn(console, 'error').mockImplementation((...args) => errors.push(args));
    const container = document.createElement('div');
    document.body.appendChild(container);
    const html = renderMarkdown(body(), 'en');
    container.innerHTML = renderToString(<MarkdownContent html={html} />);
    const before = container.textContent;
    let root: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => { root = hydrateRoot(container, <MarkdownContent html={html} />, { onRecoverableError: (e) => errors.push(e) }); });
      expect(errors).toEqual([]);
      expect(container.textContent).toBe(before);
    } finally {
      await act(async () => { root!.unmount(); });
      container.remove();
      consoleError.mockRestore();
      vi.unstubAllGlobals();
    }
  }, 15000);
});
