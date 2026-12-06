export const CHANGELOG_TRACKS = ['Formal Core', 'Live Systems', 'Living Core', 'Books', 'Publications', 'Negative Results', 'Website'] as const;
export type ChangelogTrack = typeof CHANGELOG_TRACKS[number];

export const ROADMAP_STATUSES = ['Verified / Shipped', 'Active Next', 'Open Physical Gate', 'Closed Negative'] as const;
export type RoadmapStatus = typeof ROADMAP_STATUSES[number];

export interface ProgramLink { label: string; url: string }
interface ProgramRecord {
  name: string;
  version: string;
  updated: string;
  url: string;
  jsonUrl: string;
  description: string;
}
export interface ChangelogChange {
  id: string;
  tracks: ChangelogTrack[];
  title: string;
  summary: string;
  links: ProgramLink[];
}
export interface Changelog extends ProgramRecord {
  entries: Array<{ id: string; date: string; title: string; changes: ChangelogChange[] }>;
}
export interface RoadmapMilestone {
  id: string;
  status: RoadmapStatus;
  title: string;
  description: string;
  links: ProgramLink[];
}
export interface Roadmap extends ProgramRecord {
  pillars: Array<{ id: string; title: string; series: string; milestones: RoadmapMilestone[] }>;
}
