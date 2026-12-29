#!/usr/bin/env node
/** Validate the public program-record source JSON, including on-site destinations. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TRACKS = new Set(['Formal Core', 'Live Systems', 'Living Core', 'Books', 'Publications', 'Negative Results', 'Website']);
const STATUSES = new Set(['Verified / Shipped', 'Active Next', 'Open Physical Gate', 'Closed Negative']);
const text = (value) => typeof value === 'string' && value.trim().length > 0;
const date = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

export function validateProgramUpdateObjects(changelog, roadmap, root = ROOT) {
  const errors = [];
  const ids = new Set();
  function id(value, context) {
    if (!text(value) || !/^[a-z0-9][a-z0-9-]*$/.test(value) || ids.has(`${context}:${value}`)) errors.push(`${context}: invalid or duplicate id ${value}`);
    ids.add(`${context}:${value}`);
  }
  function links(items, context) {
    if (!Array.isArray(items) || items.length === 0) { errors.push(`${context}: sources/reading links required`); return; }
    const seen = new Set();
    for (const item of items) {
      if (!item || !text(item.label) || !text(item.url) || !/^(https:\/\/|\/(?!\/))/.test(item.url) || /[\s\x00-\x1f]/.test(item.url)) {
        errors.push(`${context}: invalid source link`); continue;
      }
      if (seen.has(item.url)) errors.push(`${context}: duplicate source link ${item.url}`);
      seen.add(item.url);
      let url;
      try { url = new URL(item.url, 'https://fractalresonance.com'); } catch { errors.push(`${context}: invalid URL ${item.url}`); continue; }
      if (url.origin !== 'https://fractalresonance.com') continue;
      const route = decodeURIComponent(url.pathname).replace(/^\//, '').replace(/\/$/, '');
      const [, lang, rest = ''] = route.match(/^(en|es|fr|fa)(?:\/(.*))?$/) || [];
      const targets = lang ? [
        path.join(root, 'src/app/[lang]', rest, 'page.tsx'),
        path.join(root, 'content', lang, `${rest}.md`),
        path.join(root, 'content', lang, rest, 'index.md'),
      ] : [path.join(root, 'public', route)];
      if (!targets.some((target) => fs.existsSync(target) && fs.statSync(target).isFile())) errors.push(`${context}: missing on-site destination ${item.url}`);
      if (url.hash && rest === 'falsifications') {
        const ledger = JSON.parse(fs.readFileSync(path.join(root, 'public/falsification-ledger.json'), 'utf8'));
        if (!ledger.entries.some((entry) => entry.id === url.hash.slice(1))) errors.push(`${context}: missing ledger anchor ${item.url}`);
      }
    }
  }
  function base(record, name) {
    if (!record || typeof record !== 'object') { errors.push(`${name}: record object required`); return false; }
    for (const field of ['name', 'version', 'description']) if (!text(record[field])) errors.push(`${name}: ${field} required`);
    if (!date(record.updated)) errors.push(`${name}: valid updated date required`);
    if (record.url !== `https://fractalresonance.com/en/${name}` || record.jsonUrl !== `https://fractalresonance.com/${name}.json`) errors.push(`${name}: canonical URLs required`);
    if (JSON.stringify(record).includes('/home/mumega')) errors.push(`${name}: private filesystem path`);
    return true;
  }
  if (base(changelog, 'changelog')) {
    if (!Array.isArray(changelog.entries) || !changelog.entries.length) errors.push('changelog: dated entries required');
    let previous = changelog.updated;
    for (const entry of Array.isArray(changelog.entries) ? changelog.entries : []) {
      id(entry.id, 'changelog date');
      if (!date(entry.date) || entry.date > previous) errors.push(`changelog ${entry.id}: dates must be reverse chronological and no later than updated`);
      previous = entry.date;
      if (!text(entry.title)) errors.push(`changelog ${entry.id}: title required`);
      if (!Array.isArray(entry.changes) || !entry.changes.length) errors.push(`changelog ${entry.id}: changes required`);
      for (const change of Array.isArray(entry.changes) ? entry.changes : []) {
        id(change.id, 'changelog change');
        if (!text(change.title) || !text(change.summary)) errors.push(`changelog ${change.id}: title/summary required`);
        if (!Array.isArray(change.tracks) || !change.tracks.length || change.tracks.some((track) => !TRACKS.has(track))) errors.push(`changelog ${change.id}: invalid tracks`);
        links(change.links, `changelog ${change.id}`);
      }
    }
  }
  if (base(roadmap, 'roadmap')) {
    if (!Array.isArray(roadmap.pillars) || roadmap.pillars.length !== 4) errors.push('roadmap: exactly four program pillars required');
    for (const pillar of Array.isArray(roadmap.pillars) ? roadmap.pillars : []) {
      id(pillar.id, 'roadmap pillar');
      if (!text(pillar.title) || !text(pillar.series)) errors.push(`roadmap ${pillar.id}: title/series required`);
      if (!Array.isArray(pillar.milestones) || !pillar.milestones.length) errors.push(`roadmap ${pillar.id}: milestones required`);
      for (const item of Array.isArray(pillar.milestones) ? pillar.milestones : []) {
        id(item.id, 'roadmap milestone');
        if (!STATUSES.has(item.status)) errors.push(`roadmap ${item.id}: invalid status`);
        if (!text(item.title) || !text(item.description)) errors.push(`roadmap ${item.id}: title/description required`);
        links(item.links, `roadmap ${item.id}`);
        if (item.id === 'physics-negative') {
          const ledger = JSON.parse(fs.readFileSync(path.join(root, 'public/falsification-ledger.json'), 'utf8'));
          const expected = `${ledger.entries.length} typed falsification-ledger entries`;
          if (item.title !== expected) errors.push(`roadmap ${item.id}: title must be "${expected}" to match falsification-ledger.json`);
        }
      }
    }
  }
  return { ok: errors.length === 0, errors };
}

export function validateProgramUpdates(root = ROOT) {
  try {
    const read = (name) => JSON.parse(fs.readFileSync(path.join(root, 'public', `${name}.json`), 'utf8'));
    return validateProgramUpdateObjects(read('changelog'), read('roadmap'), root);
  } catch (error) { return { ok: false, errors: [`Program records could not be read: ${error.message}`] }; }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = validateProgramUpdates();
  if (!result.ok) { console.error(result.errors.join('\n')); process.exitCode = 1; }
  else console.log('✓ Program records verified (changelog, four-pillar roadmap, statuses, dates, and source links).');
}
