import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCanonicalPapers } from '../../scripts/generate-ai-entrypoints.mjs';

const root = process.cwd();

// Exact published Zenodo bytes, downloaded from the version-specific record files.
const WAVE4_PDFS = [
  { id: 'FRC-830-006', doi: '10.5281/zenodo.24985849', bytes: 155951, md5: 'ac168ce7c53f762979946a16853310a1', sha256: '2f96cd8e9c0ff73757801a3930f344112eb2b80cfb3f146e45297cb539974896' },
  { id: 'FRC-841-101', doi: '10.5281/zenodo.24985853', bytes: 185301, md5: '29b1516e020e5f82fa4d4943933f2b63', sha256: '9d9fe40e678fc4c8540e71b3c0bbab0bcad048b55a35d2f329e2ad55cd5f2471' },
  { id: 'FRC-841-102', doi: '10.5281/zenodo.24985861', bytes: 151379, md5: 'df53aa196be72a94c88232c37b968a3c', sha256: '99742d781f90ab187a85bf41b3b49287a7d92385279c6f1010e782f0fc0d6ac7' },
] as const;

describe('paper PDF routing', () => {
  it('keeps downloadable PDFs outside the legacy paper-page redirect namespace', () => {
    const page = fs.readFileSync(
      path.join(root, 'src/app/[lang]/papers/[id]/page.tsx'),
      'utf8'
    );

    expect(page).toContain("'public', 'paper-pdfs'");
    expect(page).toContain('href={`/paper-pdfs/${canonicalId}.pdf`}');
    expect(fs.existsSync(path.join(root, 'public/paper-pdfs/FRC-100-002.pdf'))).toBe(true);
  });

  it.each(WAVE4_PDFS)('preserves published bytes and DOI text for $id', (paper) => {
    const pdf = path.join(root, 'public', 'paper-pdfs', `${paper.id}.pdf`);
    const bytes = fs.readFileSync(pdf);
    expect(bytes.length).toBe(paper.bytes);
    expect(crypto.createHash('md5').update(bytes).digest('hex')).toBe(paper.md5);
    expect(crypto.createHash('sha256').update(bytes).digest('hex')).toBe(paper.sha256);
    const text = execFileSync('pdftotext', [pdf, '-'], { encoding: 'utf8' });
    expect(text).toContain(paper.doi);
    expect(text).not.toMatch(/pending/i);
  });

  it('exposes Wave 4 downloads alongside the existing flagship PDFs in generated entrypoints', () => {
    const papers = loadCanonicalPapers(root);
    const agent = JSON.parse(fs.readFileSync(path.join(root, 'public/agent.json'), 'utf8'));
    const entries = [...agent.reciprocity_mathematics_route, ...agent.frontier_route];
    const llms = fs.readFileSync(path.join(root, 'public/llms.txt'), 'utf8');
    const full = fs.readFileSync(path.join(root, 'public/llms-full.txt'), 'utf8');

    for (const id of ['FRC-830-005', 'FRC-841-100', ...WAVE4_PDFS.map((paper) => paper.id)]) {
      const pdfUrl = `/paper-pdfs/${id}.pdf`;
      expect(papers.find((paper: { id: string }) => paper.id === id)?.pdfUrl).toBe(pdfUrl);
      expect(entries.find((paper: { id: string }) => paper.id === id)?.pdf_url).toBe(pdfUrl);
      // The compact FRC 830 table declares the shared PDF path pattern;
      // frontier records list each PDF explicitly.
      if (id.startsWith('FRC-841-')) {
        expect(llms).toContain(`PDF: https://fractalresonance.com${pdfUrl}`);
      } else {
        expect(llms).toContain(`| ${id} — `);
        expect(llms).toContain('Paper PDFs use `/paper-pdfs/<FRC-ID>.pdf`.');
      }
      const digest = full.split(`#### ${id} — `)[1]?.split('\n#### ')[0];
      expect(digest).toContain(`- PDF: https://fractalresonance.com${pdfUrl}`);
    }
  });

  it('redirects legacy PDF URLs before the general paper-page wildcard', () => {
    const redirects = fs
      .readFileSync(path.join(root, 'public/_redirects'), 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));

    const pdfRedirect = redirects.indexOf('/papers/:id.pdf  /paper-pdfs/:id.pdf  301');
    const pageRedirect = redirects.indexOf('/papers/*  /en/papers/:splat  301');

    expect(pdfRedirect).toBeGreaterThanOrEqual(0);
    expect(pageRedirect).toBeGreaterThan(pdfRedirect);
  });
});
