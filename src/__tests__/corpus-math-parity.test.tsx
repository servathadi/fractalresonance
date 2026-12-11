import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import renderMathInElement from 'katex/contrib/auto-render';
import { MarkdownContent } from '@/components/MarkdownContent';
import { renderMarkdown } from '@/lib/markdown';
import * as content from '@/lib/content';

const inventory = content.getLanguages().flatMap((lang) => {
  const collections = [
    ['papers', content.getPapers], ['articles', content.getArticles],
    ['blog', content.getBlogPosts], ['topics', content.getTopics],
    ['people', content.getPeople], ['books', content.getBooks], ['concepts', content.getConcepts],
  ] as const;
  return [
    ...collections.flatMap(([type, load]) => load(lang).map((item) => ({ id: `${lang}/${type}/${item.frontmatter.id}`, lang, body: item.body }))),
    ...content.getBooks(lang).flatMap((book) => content.getBookChapters(lang, book.frontmatter.id)
      .map((chapter) => ({ id: `${lang}/chapter/${book.frontmatter.id}/${chapter.filename}`, lang, body: chapter.body }))),
  ];
});

describe('Complete published corpus math parity', () => {
  it('matches the previous auto-render formula and error counts on all 527 documents', () => {
    expect(inventory).toHaveLength(527);
    const failures: string[] = [];
    const measured = new Map<string, { actual: number; reference: number }>();
    let formulas = 0;
    let errorExpressions = 0;
    for (const item of inventory) {
      const html = renderMarkdown(item.body, item.lang);
      const reference = document.createElement('div');
      reference.innerHTML = html;
      renderMathInElement(reference, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
        throwOnError: false, strict: false,
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
      });
      const markup = renderToString(<MarkdownContent html={html} />);
      // Inspect exact class tokens in SSR bytes, without creating a second
      // large DOM. The independent reference uses the previous DOM renderer.
      const classes = [...markup.matchAll(/\bclass="([^"]*)"/g)].map((match) => match[1].split(/\s+/));
      const actual = classes.filter((tokens) => tokens.includes('katex')).length;
      const errors = classes.filter((tokens) => tokens.includes('katex-error')).length;
      const expected = reference.querySelectorAll('.katex').length;
      const expectedErrors = reference.querySelectorAll('.katex-error').length;
      if (actual !== expected || errors !== expectedErrors) failures.push(`${item.id}: formulas ${actual}/${expected}, errors ${errors}/${expectedErrors}`);
      measured.set(item.id, { actual, reference: expected });
      formulas += expected;
      errorExpressions += expectedErrors;
      reference.replaceChildren();
    }
    console.log(`CORPUS_MATH_PARITY documents=${inventory.length} matches=${inventory.length - failures.length} regressions=${failures.length} formulas=${formulas} referenceErrors=${errorExpressions}`);
    expect(failures).toEqual([]);
    // Pin the independently identified entity-heavy examples so loss on both
    // sides or accidental inventory narrowing cannot turn this check green.
    for (const [id, expected] of Object.entries({
      'en/papers/FRC-841-100': 544,
      'en/papers/FRC-830-005': 466,
      'en/papers/FRC-100-006': 600,
      'en/papers/FRC-100-000': 58,
      'es/papers/FRC-566-001': 74,
      'fa/papers/FRC-566-001': 74,
      'fr/papers/FRC-566-001': 74,
    })) expect(measured.get(id), id).toEqual({ actual: expected, reference: expected });
  }, 300000);
});
