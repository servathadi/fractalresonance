import changelog from '../../public/changelog.json';
import roadmap from '../../public/roadmap.json';
import type { Changelog, Roadmap } from './program-updates';

// The public JSON is the source of truth; npm run validate checks its schema and links.
// Keep this module on the server so the client receives only the selected record.
export function getChangelog(): Changelog { return changelog as Changelog; }
export function getRoadmap(): Roadmap { return roadmap as Roadmap; }
