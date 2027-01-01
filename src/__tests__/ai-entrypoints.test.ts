import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  checkAiEntrypoints,
  generateEntrypoints,
  loadCanonicalPapers,
} from '../../scripts/generate-ai-entrypoints.mjs';

const root = process.cwd();

function readPublic(fileName: string): string {
  return fs.readFileSync(path.join(root, 'public', fileName), 'utf8');
}

describe('AI-facing entrypoints generation and drift checks', () => {
  it('ships every top-level public static file advertised in llms.txt with non-empty content', () => {
    // These two XML endpoints are emitted by Next static-export routes, not public/.
    const exportedRoutes = new Set(['/sitemap.xml', '/video-sitemap.xml']);
    const paths = [...readPublic('llms.txt').matchAll(/https:\/\/fractalresonance\.com\/([\w.-]+\.[\w]+)(?=[\s)`]|$)/g)]
      .map((match) => `/${match[1]}`)
      .filter((file) => !exportedRoutes.has(file));
    expect(paths).toContain('/FRC-100-100.md');
    for (const file of new Set(paths)) {
      const fullPath = path.join(root, 'public', file);
      expect(fs.existsSync(fullPath), `${file} is advertised but missing`).toBe(true);
      expect(fs.readFileSync(fullPath, 'utf8').trim().length, `${file} is empty`).toBeGreaterThan(0);
    }
  });

  it('exports the complete standalone stance directly from its canonical manuscript', () => {
    const canonical = fs.readFileSync(path.join(root, 'content/en/papers/FRC-100-100.md'), 'utf8');
    expect(readPublic('FRC-100-100.md')).toBe(canonical);
    expect(generateEntrypoints(root).files['public/FRC-100-100.md']).toBe(canonical);
  });

  it('verifies public/llms.txt, public/agent.md, public/agent.json, and public/catalog.json are in sync', () => {
    const result = checkAiEntrypoints(root);
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it('generates byte-for-byte deterministic output across repeated invocations', () => {
    const first = generateEntrypoints(root).files;
    const second = generateEntrypoints(root).files;
    expect(second).toEqual(first);
    expect(readPublic('llms.txt')).toBe(first['public/llms.txt']);
    expect(readPublic('agent.md')).toBe(first['public/agent.md']);
    expect(readPublic('agent.json')).toBe(first['public/agent.json']);
    expect(readPublic('llms-full.txt')).toBe(first['public/llms-full.txt']);
  });

  it('matches the active paper set and versions in public/catalog.json across all three files', () => {
    const catalog = JSON.parse(readPublic('catalog.json'));
    const agentJson = JSON.parse(readPublic('agent.json'));
    const agentMd = readPublic('agent.md');
    const llmsTxt = readPublic('llms.txt');

    const activeCatalogPapers = catalog.content.en.papers.filter(
      (p: { epistemicStatus?: string; publicationState?: string }) =>
        p.epistemicStatus !== 'archive' &&
        String(p.publicationState || '').toLowerCase() !== 'revision pending',
    );

    const activeIdsFromCatalog = activeCatalogPapers.map((p: { id: string }) => p.id).sort();
    const activeIdsFromAgent = agentJson.active_papers.map((p: { id: string }) => p.id).sort();

    expect(activeIdsFromAgent).toEqual(activeIdsFromCatalog);

    const agentVersionById = new Map(
      agentJson.active_papers.map((p: { id: string; version: string | null }) => [p.id, p.version]),
    );

    for (const paper of activeCatalogPapers) {
      expect(agentVersionById.get(paper.id)).toBe(paper.version || null);
      expect(agentMd).toContain(paper.id);
      expect(llmsTxt).toContain(paper.id);
      if (paper.version) {
        expect(agentMd).toContain(paper.version);
        expect(llmsTxt).toContain(paper.version);
      }
    }
  });

  it('presents FRC 700.000-700.007 as the active threshold-framework route and FRC 700.777 as superseded historical/origin material', () => {
    const agentJson = JSON.parse(readPublic('agent.json'));
    const agentMd = readPublic('agent.md');
    const llmsTxt = readPublic('llms.txt');

    const thresholdIds = agentJson.threshold_route.map((p: { id: string }) => p.id);
    expect(thresholdIds).toEqual([
      'FRC-700-000',
      'FRC-700-001',
      'FRC-700-002',
      'FRC-700-003',
      'FRC-700-004',
      'FRC-700-005',
      'FRC-700-006',
      'FRC-700-007',
    ]);

    const activeRouteIds = new Set([
      ...agentJson.primary_route.map((p: { id: string }) => p.id),
      ...agentJson.frontier_route.map((p: { id: string }) => p.id),
      ...thresholdIds,
      ...agentJson.reciprocity_mathematics_route.map((p: { id: string }) => p.id),
    ]);
    expect(activeRouteIds.has('FRC-700-777')).toBe(false);

    expect(agentJson.superseded_origin_material).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'FRC-700-777',
          publication_state: 'archived',
          canon_status: 'archive',
          epistemic_status: 'archive',
          superseded_by: 'FRC-700-000 through FRC-700-007',
        }),
      ]),
    );

    expect(llmsTxt).toContain('Superseded historical / origin material');
    expect(llmsTxt).toContain('FRC-700-777 (v1.0, archived): superseded by FRC-700-000 through FRC-700-007');
    expect(agentMd).toContain('Superseded origin note');
    expect(agentMd).toContain('superseded by `FRC-700-000 through FRC-700-007`');
  });

  it('includes FRC 830.000-830.006 with accurate no-promotion language and preserves all six epistemic distinctions', () => {
    const agentJson = JSON.parse(readPublic('agent.json'));
    const agentMd = readPublic('agent.md');
    const llmsTxt = readPublic('llms.txt');

    expect(agentJson.reciprocity_mathematics_route.map((p: { id: string; version: string }) => [p.id, p.version])).toEqual([
      ['FRC-830-000', 'v0.1'],
      ['FRC-830-001', 'v0.1'],
      ['FRC-830-002', 'v0.1'],
      ['FRC-830-003', 'v0.1'],
      ['FRC-830-004', 'v0.1'],
      ['FRC-830-005', 'v0.3'],
      ['FRC-830-006', 'v0.2'],
      ['FRC-830-301', 'v0.1'],
    ]);
    expect(agentJson.canon.reciprocity_mathematics.no_promotion).toBe(true);
    const p830005 = agentJson.reciprocity_mathematics_route.find((p: { id: string }) => p.id === 'FRC-830-005');
    expect(p830005?.alphaxiv_url).toBe(
      'https://www.alphaxiv.org/abs/2611.frc-830-005-quantum-born-reciprocity-obstruction',
    );

    for (const text of [llmsTxt, agentMd]) {
      expect(text).toContain('Majid-style self-duality');
      expect(text).toContain('CPTP');
      expect(text.toLowerCase()).toContain('exact mathematics');
      expect(text.toLowerCase()).toContain('operational models');
      expect(text.toLowerCase()).toContain('framework interpretation');
      expect(text.toLowerCase()).toContain('model-specific findings');
      expect(text.toLowerCase()).toContain('conjectures');
      expect(text.toLowerCase()).toContain('empirical gates');
    }

    expect(Object.keys(agentJson.epistemic_distinctions)).toEqual([
      'exact_mathematics',
      'operational_models',
      'framework_interpretation',
      'model_specific_findings',
      'conjectures',
      'empirical_gates',
    ]);
  });

  it('fails drift check when an AI entrypoint or catalog.json is perturbed', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'frc-ai-drift-'));
    try {
      fs.symlinkSync(path.join(root, 'content'), path.join(tmpRoot, 'content'));
      fs.mkdirSync(path.join(tmpRoot, 'public'), { recursive: true });
      fs.symlinkSync(path.join(root, 'public', 'paper-pdfs'), path.join(tmpRoot, 'public', 'paper-pdfs'));
      fs.symlinkSync(path.join(root, 'public', 'book-pdfs'), path.join(tmpRoot, 'public', 'book-pdfs'));
      fs.mkdirSync(path.join(tmpRoot, 'src/lib'), { recursive: true });
      fs.copyFileSync(path.join(root, 'src/lib/book-downloads.json'), path.join(tmpRoot, 'src/lib/book-downloads.json'));
      for (const file of [
        'catalog.json',
        'falsification-ledger.json',
        'roadmap.json',
        'changelog.json',
        'rsi-literature-map.json',
        'llms.txt',
        'llms-full.txt',
        'agent.md',
        'agent.json',
        'FRC-100-100.md',
      ]) {
        fs.copyFileSync(path.join(root, 'public', file), path.join(tmpRoot, 'public', file));
      }

      expect(checkAiEntrypoints(tmpRoot).ok).toBe(true);

      // Perturb public/llms.txt
      const llmsPath = path.join(tmpRoot, 'public', 'llms.txt');
      fs.appendFileSync(llmsPath, '\n# manual drift\n');
      const driftResult = checkAiEntrypoints(tmpRoot);
      expect(driftResult.ok).toBe(false);
      expect(driftResult.errors.some((e) => e.includes('public/llms.txt'))).toBe(true);

      fs.copyFileSync(path.join(root, 'public', 'llms.txt'), llmsPath);
      const fullPath = path.join(tmpRoot, 'public', 'llms-full.txt');
      fs.appendFileSync(fullPath, '\n# manual drift\n');
      expect(checkAiEntrypoints(tmpRoot).errors.some((e) => e.includes('public/llms-full.txt is out of sync'))).toBe(true);
      fs.copyFileSync(path.join(root, 'public', 'llms-full.txt'), fullPath);
      const stancePath = path.join(tmpRoot, 'public', 'FRC-100-100.md');
      fs.writeFileSync(stancePath, 'stale briefing\n');
      expect(checkAiEntrypoints(tmpRoot).errors.some((e) => e.includes('public/FRC-100-100.md is out of sync'))).toBe(true);
      fs.unlinkSync(stancePath);
      expect(checkAiEntrypoints(tmpRoot).errors.some((e) => e.includes('public/FRC-100-100.md is missing'))).toBe(true);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('preserves rawPublicationState before normalization so governance catches frontmatter regressions', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'frc-raw-pubstate-'));
    try {
      const tmpPapersDir = path.join(tmpRoot, 'content', 'en', 'papers');
      fs.mkdirSync(tmpPapersDir, { recursive: true });
      fs.mkdirSync(path.join(tmpRoot, 'public'), { recursive: true });
      fs.symlinkSync(path.join(root, 'public', 'paper-pdfs'), path.join(tmpRoot, 'public', 'paper-pdfs'));

      const srcPaper = fs.readFileSync(path.join(root, 'content', 'en', 'papers', 'FRC-566-010.md'), 'utf8');
      const mutated = srcPaper.replace(/publicationState:\s*revision pending/, 'publicationState: preprint');
      fs.writeFileSync(path.join(tmpPapersDir, 'FRC-566-010.md'), mutated, 'utf8');

      const [paper] = loadCanonicalPapers(tmpRoot);
      expect(paper.id).toBe('FRC-566-010');
      expect(paper.rawPublicationState).toBe('preprint');
      expect(paper.publicationState).toBe('revision pending');
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
