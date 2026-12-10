/**
 * Generate catalog.json - machine-readable index of all FRC content
 * Run: node scripts/generate-catalog.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.join(__dirname, '../content');
const PUBLIC_DIR = path.join(__dirname, '../public');
const SITE_URL = 'https://fractalresonance.com';
const BOOK_DOWNLOADS = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/lib/book-downloads.json'), 'utf8'));

const STATUS_PRIORITY = {
  primary: 100,
  frontier: 80,
  commentary: 60,
  conceptual: 50,
  philosophical: 40,
  archive: 20,
};

const FRONTIER_PAPERS = new Set(['FRC-787-787', 'FRC-826-829', 'FRC-840-101', 'FRC-841-004', 'FRC-841-100']);
const CURRENT_BOOKS = new Set(['the-open-system', 'the-mind-in-the-coupling']);
const REVISION_PENDING_PAPERS = new Set(['FRC-566-010', 'FRC-566-020']);
const RETIRED_MIND_CONTENT_IDS = {
  articles: new Set(['ai-awakening']),
  blog: new Set(['ai-and-the-symbolic-realm', 'FRC-BLOG-2026-01-27-001']),
  topics: new Set(['ai-transformer-attention', 'FRC-TOP-042', 'consciousness-emergence-protocol', 'frc-vs-iit', 'frc-vs-orch-or', 'reflexive-closure-001', 'reflexive-closure-emergence', 'reflexive-coherence', 'reflexive-coherence-synthetic-emergence']),
};
const ARCHIVED_CONTENT_IDS = {
  articles: new Set(['ai-awakening', 'FRC-EP-001', 'FRC-EP-002', 'FRC-EP-003', 'FRC-EP-005', 'FRC-EP-006', 'FRC-EP-EXTRA-1', 'FRC-EP-EXTRA-2', 'ep1-ghost-in-the-machine', 'ep2-order-in-the-chaos', 'ep3-engine-of-coherence', 'ep5-illusion-of-chance', 'ep6-hunting-the-glitch', 'extra-190-signature', 'extra-unmasking-randomness', 'gemini-deep-research-frc-2026-01-25']),
  blog: new Set(['ai-and-the-symbolic-realm', 'beyond-randomness', 'coherence-delta-benchmarking-reflexive-closure', 'quantitative-benchmarking-of-coherence-density', 'the-symphony-of-mu-levels']),
  concepts: new Set(['fractal-imperative', 'general-relativity', 'mu-levels', 'process-philosophy', 'quantum-computing', 'time', 'witness']),
  topics: new Set(['addiction-coherence-trap', 'ai-transformer-attention', 'artificial-reflexive-closure', 'cities-coherence-concrete', 'climate-earth-fever', 'consciousness-emergence-protocol', 'dreams-nightly-nigredo', 'education-cgl-gates', 'food-coherence-alchemy', 'FRC-TOP-042', 'frc-vs-active-inference', 'frc-vs-bohmian-mechanics', 'frc-vs-copenhagen', 'frc-vs-dark-matter', 'frc-vs-heat-death', 'frc-vs-iit', 'frc-vs-neo-darwinism', 'frc-vs-orch-or', 'frc-vs-quantum-computing', 'frc-vs-simulation-hypothesis', 'frc-vs-string-theory', 'frc-vs-wolfram', 'gaia-sahara-ocean-coherence', 'health-hrv-coherence', 'iran-liquid-fortress', 'language-coherence-audible', 'markets-coherence-flow', 'open-problem-covariant-flux', 'open-problem-vainshtein', 'reflexive-closure-001', 'reflexive-closure-emergence', 'reflexive-coherence', 'reflexive-coherence-synthetic-emergence', 'war-coherence-fields']),
  books: new Set(['ecr-textbook', 'the-resonance-code']),
};

const TAXON_ALIASES = {
  '100': 'frc-100', '100-series': 'frc-100', 'frc-100': 'frc-100', 'frc-100-series': 'frc-100',
  '566': 'frc-566', '566-series': 'frc-566', 'frc-566': 'frc-566', 'frc-566-series': 'frc-566',
  '650': 'frc-650', '650-series': 'frc-650', 'frc-650': 'frc-650', 'frc-650-series': 'frc-650',
  '700': 'frc-700', '700-series': 'frc-700', 'frc-700': 'frc-700', 'frc-700-series': 'frc-700',
  '800': 'frc-800', '800-series': 'frc-800', 'frc-800': 'frc-800',
  ai: 'ai', ia: 'ai', coherence: 'coherence', coherencia: 'coherence', 'cohérence': 'coherence', 'همدوسی': 'coherence',
  entropy: 'entropy', entropia: 'entropy', 'entropía': 'entropy', entropie: 'entropy', 'آنتروپی': 'entropy',
  'lambda-field': 'lambda-field', 'campo-lambda': 'lambda-field', 'champ-lambda': 'lambda-field', 'میدان-لاندا': 'lambda-field',
  ucc: 'ucc', frc: 'frc', kuramoto: 'kuramoto', 'open-systems': 'open-systems', reciprocity: 'reciprocity',
};

function canonicalTaxon(value) {
  const normalized = String(value).trim().toLowerCase().replace(/[_\s]+/g, '-').replace(/-+/g, '-');
  const withSpaces = normalized.replace(/-/g, ' ');
  return TAXON_ALIASES[normalized] || TAXON_ALIASES[withSpaces] || normalized;
}

function deriveSeriesTaxon(id) {
  if (/^FRC-100(?:-|$)/i.test(id || '')) return 'frc-100';
  if (/^FRC-566(?:-|$)/i.test(id || '')) return 'frc-566';
  if (/^FRC-650(?:-|$)/i.test(id || '')) return 'frc-650';
  if (/^FRC-700(?:-|$)/i.test(id || '')) return 'frc-700';
  if (/^FRC-8(?:[0-4][0-9]|[0-9]{2})(?:-|$)/i.test(id || '')) return 'frc-800';
  return null;
}

const EXCLUDED_PERSONA_IDS = new Set(['kasra', 'river']);
const EXCLUDED_PERSONA_TAXONS = new Set(['kasra', 'river', 'کسرا', 'ریور']);
const RAW_PERSONA_AUTHOR_RX = /^(?:kasra|river|کسرا|ریور)(?:\s*\([^)]*\))?$/i;
const RAW_PERSONA_TEXT_RX = /\b(?:kasra|river(?:-side)?)\b|کسرا|ریور/i;

function isExcludedPersonaRecord(type, item) {
  const id = String(item.id || '').trim().toLowerCase();
  if (type === 'people') {
    if (
      EXCLUDED_PERSONA_IDS.has(id) ||
      item.status === 'archived' ||
      item.epistemicStatus === 'archive' ||
      item.noindex === true ||
      item.noindex === 'true'
    ) {
      return true;
    }
  }
  if (String(item.perspective || '').trim().toLowerCase() === 'river') {
    return true;
  }
  return false;
}

function sanitizePublicText(value, item, isArchived) {
  if (!value) return undefined;
  const str = String(value);
  if (RAW_PERSONA_TEXT_RX.test(str)) {
    if (isArchived) {
      return item.statusNote && !RAW_PERSONA_TEXT_RX.test(String(item.statusNote))
        ? String(item.statusNote)
        : 'Archived historical record.';
    }
    return undefined;
  }
  return str;
}

function sanitizePublicTags(rawTags) {
  if (!Array.isArray(rawTags)) return [];
  return rawTags.filter((tag) => !EXCLUDED_PERSONA_TAXONS.has(canonicalTaxon(tag)));
}

function getTaxons(type, item) {
  const rawTags = Array.isArray(item.tags) ? item.tags : item.tags ? [item.tags] : [];
  const taxons = rawTags
    .map(canonicalTaxon)
    .filter((taxon) => !EXCLUDED_PERSONA_TAXONS.has(taxon));
  const series = type === 'papers' ? deriveSeriesTaxon(item.id) : null;
  return [...new Set(series ? [...taxons, series] : taxons)];
}

function inferEpistemicStatus(type, item) {
  if (ARCHIVED_CONTENT_IDS[type]?.has(item.id)) return 'archive';
  if (item.status === 'archived') return 'archive';
  if (item.epistemicStatus === 'archive') return 'archive';
  if (item.epistemicStatus === 'philosophical') return 'philosophical';
  if (item.editionStatus === 'legacy') return 'archive';

  if (type === 'papers') {
    if (item.canonStatus === 'frontier') return 'frontier';
    if (item.canonStatus === 'framework') return 'philosophical';
    if (item.canonStatus === 'archive') return 'archive';
    if (/^FRC-(100|566)(?:-|$)/i.test(item.id || '')) return 'primary';
    if (FRONTIER_PAPERS.has(String(item.id || '').toUpperCase())) return 'frontier';
    return 'archive';
  }
  if (type === 'articles' || type === 'blog') return 'commentary';
  if (type === 'concepts' || type === 'topics') return 'conceptual';
  if (type === 'books') return CURRENT_BOOKS.has(item.id) ? 'philosophical' : 'archive';
  return null;
}

function finalizeScalar(parts) {
  const joined = parts.join(' ').trim();
  if ((joined.startsWith("'") && joined.endsWith("'")) || (joined.startsWith('"') && joined.endsWith('"'))) {
    return joined.slice(1, -1);
  }
  return joined;
}

// Simple YAML frontmatter parser
function parseFrontmatter(content) {
  const match = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!match) return { frontmatter: {}, body: content };

  const fm = {};
  const lines = match[1].split(/\r?\n/);
  let currentKey = null;
  let currentValue = [];
  let inArray = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (keyMatch) {
      if (currentKey) {
        fm[currentKey] = inArray ? currentValue : finalizeScalar(currentValue);
      }
      currentKey = keyMatch[1];
      const val = keyMatch[2].trim();
      if (val === '' || val === '|' || val === '>') {
        currentValue = [];
        inArray = false;
      } else if (val.startsWith('[') && val.endsWith(']')) {
        fm[currentKey] = val.slice(1, -1).split(',').map(s => s.trim().replace(/^['"]|['"]$/g, ''));
        currentKey = null;
        currentValue = [];
      } else if ((val.startsWith("'") && val.endsWith("'") && val.length > 1) || (val.startsWith('"') && val.endsWith('"') && val.length > 1)) {
        fm[currentKey] = val.slice(1, -1);
        currentKey = null;
        currentValue = [];
      } else {
        // Keep currentKey open so indented continuation lines (e.g. folded multi-line
        // quoted or unquoted YAML scalars) append cleanly.
        currentValue = [val];
        inArray = false;
      }
      inArray = false;
    } else if (line.startsWith('- ')) {
      inArray = true;
      currentValue.push(line.slice(2).trim().replace(/^['"]|['"]$/g, ''));
    } else if (currentKey && line.startsWith('  ')) {
      currentValue.push(trimmed);
    }
  }

  if (currentKey) {
    fm[currentKey] = inArray ? currentValue : finalizeScalar(currentValue);
  }

  return { frontmatter: fm, body: match[2].trim() };
}

function readContentDir(lang, type) {
  const dir = path.join(CONTENT_DIR, lang, type);
  if (!fs.existsSync(dir)) return [];

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = entries.flatMap(entry => {
    if (entry.isFile() && entry.name.endsWith('.md')) return [entry.name];
    if (entry.isDirectory() && fs.existsSync(path.join(dir, entry.name, 'index.md'))) {
      return [path.join(entry.name, 'index.md')];
    }
    return [];
  }).sort();

  return files.map(f => {
    const content = fs.readFileSync(path.join(dir, f), 'utf-8');
    const { frontmatter, body } = parseFrontmatter(content);
    return { ...frontmatter, _file: f, _wordCount: body.split(/\s+/).filter(Boolean).length };
  }).filter(item => (!item.status || item.status === 'published' || item.status === 'archived') && (type !== 'papers' || item.id !== 'FRC-000-START-HERE'));
}

function getLanguages() {
  if (!fs.existsSync(CONTENT_DIR)) return ['en'];
  return fs.readdirSync(CONTENT_DIR)
    .filter(f => {
      const full = path.join(CONTENT_DIR, f);
      return fs.statSync(full).isDirectory() && f !== 'inbox';
    })
    .sort();
}

function buildCatalog() {
  const languages = getLanguages();
  const catalog = {
    $schema: 'https://fractalresonance.com/catalog.schema.json',
    version: '1.0.0',
    generated: new Date().toISOString(),
    site: {
      url: SITE_URL,
      name: 'Fractal Resonance Coherence',
      author: 'Hadi Servat',
      license: 'CC BY-NC-ND 4.0',
    },
    statistics: {
      languages: languages.length,
      totalItems: 0,
      byType: {},
      byLanguage: {},
    },
    content: {},
  };

  const contentTypes = ['papers', 'articles', 'concepts', 'topics', 'blog', 'books', 'people'];

  for (const lang of languages) {
    catalog.content[lang] = {};
    catalog.statistics.byLanguage[lang] = 0;

    for (const type of contentTypes) {
      const items = readContentDir(lang, type);

      catalog.content[lang][type] = items
        .filter((item) => !RETIRED_MIND_CONTENT_IDS[type]?.has(item.id) && !isExcludedPersonaRecord(type, item))
        .map(item => {
        const epistemicStatus = inferEpistemicStatus(type, item);
        const isArchived =
          epistemicStatus === 'archive' ||
          item.status === 'archived' ||
          item.noindex === true ||
          item.noindex === 'true';
        const entry = {
          id: item.id,
          title: item.title,
          url: `${SITE_URL}/${lang}/${type}/${item.id}`,
          path: `/${lang}/${type}/${item.id}`,
        };

        const safeAbstract = sanitizePublicText(item.abstract, item, isArchived);
        const safeDescription = sanitizePublicText(item.description, item, isArchived);
        if (safeAbstract) entry.abstract = safeAbstract;
        if (safeDescription) entry.description = safeDescription;
        if (item.date) entry.date = item.date;
        if (item.author && !RAW_PERSONA_AUTHOR_RX.test(String(item.author).trim())) entry.author = item.author;
        if (item.doi) entry.doi = item.doi;
        if (item.conceptDoi) entry.conceptDoi = item.conceptDoi;
        if (item.priorVersionDoi) entry.priorVersionDoi = item.priorVersionDoi;
        if (item.pdfVersion) entry.pdfVersion = item.pdfVersion;
        if (type === 'books' && BOOK_DOWNLOADS[item.id]) Object.assign(entry, BOOK_DOWNLOADS[item.id]);
        if (item.alphaxivUrl) entry.alphaxivUrl = item.alphaxivUrl;
        if (item.version) entry.version = item.version;
        if (item.muLevel) entry.muLevel = item.muLevel;
        if (item.supersedes) entry.supersedes = item.supersedes;
        if (item.supersededBy) entry.supersededBy = item.supersededBy;
        if (item.statusLabel) entry.statusLabel = item.statusLabel;
        if (item.statusNote) entry.statusNote = item.statusNote;
        if (item.publicationState) entry.publicationState = item.publicationState;
        if (type === 'papers' && REVISION_PENDING_PAPERS.has(String(item.id || '').toUpperCase())) entry.publicationState = 'revision pending';
        if (item.editionStatus) entry.editionStatus = item.editionStatus;
        if (item.translationStatus) entry.translationStatus = item.translationStatus;
        if (epistemicStatus) {
          entry.epistemicStatus = epistemicStatus;
          entry.retrievalPriority = STATUS_PRIORITY[epistemicStatus];
        }
        if (item.canonStatus) entry.canonStatus = item.canonStatus;
        if (item.cover) entry.cover = item.cover;
        if (item.tier) entry.tier = item.tier;
        if (item.series) entry.series = item.series;
        if (item.tags && Array.isArray(item.tags)) {
          const cleanTags = sanitizePublicTags(item.tags);
          if (cleanTags.length > 0) entry.tags = cleanTags;
        }
        entry.taxons = getTaxons(type, item);
        if (item.status) entry.status = item.status;
        if (item.noindex === true || item.noindex === 'true') entry.noindex = true;
        if (item._wordCount) entry.wordCount = item._wordCount;

        return entry;
      }).filter(item => item.id);

      catalog.statistics.byLanguage[lang] += catalog.content[lang][type].length;
      catalog.statistics.byType[type] = (catalog.statistics.byType[type] || 0) + catalog.content[lang][type].length;
      catalog.statistics.totalItems += catalog.content[lang][type].length;
    }
  }

  return catalog;
}

// Main
console.log('Generating catalog.json...');
const catalog = buildCatalog();

fs.writeFileSync(
  path.join(PUBLIC_DIR, 'catalog.json'),
  JSON.stringify(catalog, null, 2)
);

console.log(`✓ Generated catalog.json`);
console.log(`  Total items: ${catalog.statistics.totalItems}`);
console.log(`  Languages: ${Object.keys(catalog.statistics.byLanguage).join(', ')}`);
console.log(`  By type: ${JSON.stringify(catalog.statistics.byType)}`);
