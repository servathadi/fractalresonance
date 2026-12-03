import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import matter from 'gray-matter';
import { getPaperCanonStatus, getPapers, isPaperCatalogEntry } from '../lib/content';
import { getGovernanceArchiveNote } from '../lib/content-governance';

const root = process.cwd();

function readPaper(id: string): string {
  return fs.readFileSync(path.join(root, 'content', 'en', 'papers', `${id}.md`), 'utf8');
}

describe('FRC 700 current-series governance', () => {
  it('keeps FRC 700.777 addressable but marks it outside the current reading path', () => {
    const origin = readPaper('FRC-700-777');

    expect(origin).toContain('publicationState: archived');
    expect(origin).toContain('canonStatus: archive');
    expect(origin).toContain('epistemicStatus: archive');
    expect(getGovernanceArchiveNote('paper', 'FRC-700-777')).toContain('FRC 700.000 through FRC 700.007');
  });

  it('publishes FRC 700.000 through FRC 700.007 as the active bounded framework series', () => {
    for (let index = 0; index <= 7; index += 1) {
      const id = `FRC-700-${String(index).padStart(3, '0')}`;
      const paper = readPaper(id);

      expect(paper, `${id} should be published`).toContain('status: published');
      expect(paper, `${id} should be a framework paper`).toContain('canonStatus: framework');
      expect(paper, `${id} should remain a preprint`).toContain('publicationState: preprint');
    }
  });

  it('shows an explicit successor notice on the historical origin page', () => {
    const origin = readPaper('FRC-700-777');

    expect(origin).toContain('Superseded origin note');
    expect(origin).toContain('[[FRC-700-000]]');
    expect(origin).toContain('[[FRC-700-007]]');
    expect(origin).toContain('does not establish a new physical law');
  });

  it('ships the verified FRC 700.000 through FRC 700.007 v0.1 PDFs for download', () => {
    for (let index = 0; index <= 7; index += 1) {
      const id = `FRC-700-${String(index).padStart(3, '0')}`;
      const pdf = path.join(root, 'public', 'paper-pdfs', `${id}.pdf`);

      expect(fs.existsSync(pdf), `${id}.pdf should exist in public/paper-pdfs`).toBe(true);
      expect(fs.readFileSync(pdf).subarray(0, 5).toString('latin1'), `${id}.pdf should be a PDF`).toBe('%PDF-');
    }
  });
});

describe('16D series retirement', () => {
  it.each(['FRC-16D-001', 'FRC-16D-920'])('explicitly retires %s in favour of FRC 700.000 through FRC 700.007', (id) => {
    const { data } = matter(readPaper(id));

    expect(data.canonStatus).toBe('archive');
    expect(data.publicationState).toBe('archived');
    expect(data.epistemicStatus).toBe('archive');
    expect(data.noindex).toBe(true);
    expect(data.tier).not.toBe('foundational');
    expect(String(data.supersededBy)).toContain('FRC-700-000');
    expect(String(data.supersededBy)).toContain('FRC-700-007');
    expect(String(data.statusNote)).toContain('FRC 700.000 through FRC 700.007');
    expect(getGovernanceArchiveNote('paper', id)).toContain('FRC 700.000 through FRC 700.007');
  });
});

describe('paper cover posters', () => {
  it('gives every active English catalog paper a cover that exists in public/', () => {
    const active = getPapers('en').filter(
      (paper) => isPaperCatalogEntry(paper.frontmatter) && getPaperCanonStatus(paper.frontmatter) !== 'archive',
    );
    const missing = active
      .filter(({ frontmatter: { cover } }) => !cover?.startsWith('/') || !fs.existsSync(path.join(root, 'public', cover)))
      .map((paper) => paper.frontmatter.id);

    expect(active.length).toBeGreaterThan(30);
    expect(missing).toEqual([]);
  });
});
