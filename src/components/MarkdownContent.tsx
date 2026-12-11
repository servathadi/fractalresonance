'use client';

/**
 * MarkdownContent — SSR HTML with client-side interactive enhancements
 * with interactive tooltips for wikilinks and formulas.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import sanitizeHtml from 'sanitize-html';
import { Parser } from 'htmlparser2';
import { createPortal } from 'react-dom';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { matchFormula, type FormulaInfo } from '@/lib/formulas';

interface GlossaryItem {
  id: string;
  title: string;
  excerpt: string;
  type: 'paper' | 'concept' | 'book' | 'article' | 'blog' | 'topic' | 'person';
  url: string;
}

interface MarkdownContentProps {
  html: string;
  glossary?: Record<string, GlossaryItem>;
}

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    // Note: h1 is intentionally excluded - pages render h1 from frontmatter title
    // Markdown h1s are transformed to h2 to avoid duplicate h1 (SEO issue)
    'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'br', 'hr',
    'ul', 'ol', 'li',
    'pre', 'code',
    'blockquote',
    'a', 'strong', 'em', 'del',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'img', 'figure', 'figcaption',
    'div', 'span', 'sup', 'sub',
  ],
  allowedAttributes: {
    a: ['href', 'class', 'title', 'target', 'rel', 'data-wikilink-id'],
    img: ['src', 'alt', 'width', 'height', 'class', 'loading', 'decoding'],
    h2: ['id'], h3: ['id'], h4: ['id'], h5: ['id'], h6: ['id'],
    code: ['class'],
    pre: ['class'],
    div: ['class'],
    span: ['class'],
    td: ['align'],
    th: ['align'],
  },
  allowedClasses: {
    a: ['wikilink'],
    div: ['*'],
    span: ['*'],
    code: ['*'],
    pre: ['*'],
  },
  // Transform h1 → h2 to prevent duplicate h1 tags (SEO best practice)
  transformTags: {
    'h1': 'h2',
  },
};

export function MarkdownContent({ html, glossary }: MarkdownContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // The server and first client render must produce the same complete HTML.
  // Effects only attach interactions; they never supply or replace the prose.
  const sanitizedHtml = useMemo(() => renderContentHtml(html), [html]);
  
  // Tooltip state - use timeout to avoid interference with clicks
  const [tooltipData, setTooltipData] = useState<{
    id: string;
    rect: DOMRect;
  } | null>(null);

  // Formula tooltip state
  const [formulaTooltip, setFormulaTooltip] = useState<{
    formula: FormulaInfo;
    rect: DOMRect;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Math is already rendered on the server. Add formula hover affordances only.
    try {
      const katexElements = container.querySelectorAll('.katex');
      katexElements.forEach((el) => {
        const textContent = el.textContent || '';
        const formulaInfo = matchFormula(textContent);
        if (formulaInfo) {
          // Mark this element as having a known formula
          el.setAttribute('data-formula-id', formulaInfo.id);
          (el as HTMLElement).style.cursor = 'help';
        }
      });
    } catch {
      // If KaTeX fails, fall back to showing raw text.
    }
  }, [sanitizedHtml]);

  // Formula hover handlers
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let hoverTimeout: ReturnType<typeof setTimeout> | null = null;

    const handleFormulaEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const katexEl = target.closest('.katex[data-formula-id]') as HTMLElement | null;
      if (katexEl) {
        const textContent = katexEl.textContent || '';
        const formulaInfo = matchFormula(textContent);
        if (formulaInfo) {
          if (hoverTimeout) clearTimeout(hoverTimeout);
          hoverTimeout = setTimeout(() => {
            setFormulaTooltip({
              formula: formulaInfo,
              rect: katexEl.getBoundingClientRect(),
            });
          }, 300);
        }
      }
    };

    const handleFormulaLeave = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const katexEl = target.closest('.katex[data-formula-id]');
      if (katexEl) {
        if (hoverTimeout) clearTimeout(hoverTimeout);
        setFormulaTooltip(null);
      }
    };

    container.addEventListener('mouseover', handleFormulaEnter);
    container.addEventListener('mouseout', handleFormulaLeave);

    return () => {
      container.removeEventListener('mouseover', handleFormulaEnter);
      container.removeEventListener('mouseout', handleFormulaLeave);
      if (hoverTimeout) clearTimeout(hoverTimeout);
    };
  }, [sanitizedHtml]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !glossary) return;

    let hoverTimeout: ReturnType<typeof setTimeout> | null = null;

    const handleMouseEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' && target.classList.contains('wikilink')) {
        const id = target.getAttribute('data-wikilink-id');
        if (id && glossary[id]) {
          // Small delay to avoid flickering and interference with clicks
          if (hoverTimeout) clearTimeout(hoverTimeout);
          hoverTimeout = setTimeout(() => {
            setTooltipData({
              id,
              rect: target.getBoundingClientRect(),
            });
          }, 200);
        }
      }
    };

    const handleMouseLeave = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' && target.classList.contains('wikilink')) {
        if (hoverTimeout) clearTimeout(hoverTimeout);
        setTooltipData(null);
      }
    };

    // We need to attach listeners to the *container* and use delegation,
    // because the HTML is injected via innerHTML and React doesn't know about those nodes.
    container.addEventListener('mouseover', handleMouseEnter); // mouseover bubbles
    container.addEventListener('mouseout', handleMouseLeave);  // mouseout bubbles

    return () => {
      container.removeEventListener('mouseover', handleMouseEnter);
      container.removeEventListener('mouseout', handleMouseLeave);
      if (hoverTimeout) clearTimeout(hoverTimeout);
    };
  }, [glossary, sanitizedHtml]);

  return (
    <>
      <div 
        ref={containerRef}
        className="markdown-content"
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }} 
      />
      {tooltipData && glossary && glossary[tooltipData.id] && (
        <Tooltip
          item={glossary[tooltipData.id]}
          rect={tooltipData.rect}
        />
      )}
      {formulaTooltip && (
        <FormulaTooltip
          formula={formulaTooltip.formula}
          rect={formulaTooltip.rect}
        />
      )}
    </>
  );
}

/**
 * Sanitize authored HTML first, rendering math only in its escaped text nodes.
 * KaTeX's own trusted renderer supplies MathML/HTML after sanitization; authored
 * MathML, styles, event handlers and TeX HTML commands cannot bypass the policy.
 * Keep this DOM-free so SSR, hydration and later prop changes share one path.
 */
function renderContentHtml(html: string): string {
  const sanitized = sanitizeHtml(html, SANITIZE_OPTIONS);
  const ancestors: string[] = [];
  const ignored = new Set(['pre', 'code', 'script', 'noscript', 'style', 'textarea']);
  let result = '';
  let text = '';
  const flushText = () => {
    // Entity decoding can emit several callbacks for one DOM text node.
    // Coalesce them before looking for paired math delimiters, then escape
    // plain text again so decoded markup can never become authored HTML.
    const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    result += ancestors.some((name) => ignored.has(name)) ? escaped : renderMathText(escaped);
    text = '';
  };
  const parser = new Parser({
    ontext: (chunk) => { text += chunk; },
    onopentag: (name, _attributes, implied) => {
      flushText();
      if (!implied) result += sanitized.slice(parser.startIndex, parser.endIndex + 1);
      ancestors.push(name);
    },
    onclosetag: (_name, implied) => {
      flushText();
      if (!implied) result += sanitized.slice(parser.startIndex, parser.endIndex + 1);
      ancestors.pop();
    },
    onend: flushText,
  });
  // Copy only already-sanitized tag bytes. Generated KaTeX HTML is appended
  // separately, with trust:false, preserving its SVG and MathML namespaces.
  parser.end(sanitized);
  return result;
}

function renderMathText(text: string): string {
  let result = '';
  let remaining = text;
  while (remaining.includes('$')) {
    const start = remaining.indexOf('$');
    result += remaining.slice(0, start);
    remaining = remaining.slice(start);
    const delimiter = remaining.startsWith('$$') ? '$$' : '$';
    let braces = 0;
    let end = -1;
    // Match KaTeX auto-render's brace and escape handling for the existing
    // $ / $$ delimiter policy (including escaped dollars inside TeX).
    for (let i = delimiter.length; i < remaining.length; i++) {
      if (braces <= 0 && remaining.startsWith(delimiter, i)) { end = i; break; }
      if (remaining[i] === '\\') i++;
      else if (remaining[i] === '{') braces++;
      else if (remaining[i] === '}') braces--;
    }
    if (end < 0) break;
    // sanitize-html has escaped these text nodes; restore TeX operators only
    // for KaTeX, which escapes its output and runs with trust disabled.
    const math = remaining.slice(delimiter.length, end)
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    const rendered = katex.renderToString(math, {
      displayMode: delimiter === '$$', throwOnError: false, strict: false, trust: false,
    });
    // KaTeX's DOM backend rounds italic-correction margins to four decimal
    // places; its string backend does not. Preserve the previous visual layout.
    const matchingMargins = rendered.replace(/style="([^"]*)"/g, (_, style: string) =>
      `style="${style.replace(/(-?\d*\.?\d+)em/g, (_match, value: string) => `${+Number(value).toFixed(4)}em`)}"`);
    result += `<span>${matchingMargins}</span>`;
    remaining = remaining.slice(end + delimiter.length);
  }
  return result + remaining;
}

function Tooltip({ item, rect }: { item: GlossaryItem; rect: DOMRect }) {
  return createPortal(
    <div
      className="fixed z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-200"
      style={{
        top: rect.top - 8,
        left: rect.left + (rect.width/2),
        transform: 'translate(-50%, -100%)',
      }}
    >
      <div className="bg-frc-void border border-frc-gold/30 shadow-2xl p-4 rounded-md max-w-sm w-80 backdrop-blur-md bg-opacity-95 text-left">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-[10px] uppercase tracking-widest font-mono ${
            item.type === 'concept' ? 'text-frc-blue' : 'text-frc-gold'
          }`}>
            {item.type}
          </span>
          <span className="text-[10px] text-frc-steel font-mono">{item.id}</span>
        </div>
        <h4 className="text-frc-text font-medium text-sm mb-2 leading-snug">{item.title}</h4>
        <p className="text-frc-text-dim text-xs leading-relaxed line-clamp-3">
          {item.excerpt}
        </p>
      </div>
      <div
        className="absolute w-3 h-3 bg-frc-void border-r border-b border-frc-gold/30 rotate-45 left-1/2 -translate-x-1/2 -bottom-1.5"
      ></div>
    </div>,
    document.body
  );
}

function FormulaTooltip({ formula, rect }: { formula: FormulaInfo; rect: DOMRect }) {
  return createPortal(
    <div
      className="fixed z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-200"
      style={{
        top: rect.top - 8,
        left: rect.left + (rect.width/2),
        transform: 'translate(-50%, -100%)',
      }}
    >
      <div className="bg-frc-void border border-frc-blue/50 shadow-2xl p-4 rounded-md max-w-sm w-72 backdrop-blur-md bg-opacity-95 text-left">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-widest font-mono text-frc-blue">
            formula
          </span>
          <span className="text-[10px] text-frc-steel font-mono">{formula.paper}</span>
        </div>
        <h4 className="text-frc-gold font-medium text-sm mb-2 leading-snug">{formula.name}</h4>
        <p className="text-frc-text-dim text-xs leading-relaxed">
          {formula.description}
        </p>
      </div>
      <div
        className="absolute w-3 h-3 bg-frc-void border-r border-b border-frc-blue/50 rotate-45 left-1/2 -translate-x-1/2 -bottom-1.5"
      ></div>
    </div>,
    document.body
  );
}
