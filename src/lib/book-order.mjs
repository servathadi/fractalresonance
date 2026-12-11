/** Shared by HTML routes and plain-text distribution. @param {string} filename */
function chapterKey(filename) {
  const lower = filename.toLowerCase();
  if (lower.startsWith('preface')) return 10;
  if (lower.includes('reader') || lower.includes('overture')) return 20;
  if (lower.startsWith('introduction')) return 30;
  const part = lower.match(/^part[_-]?(i{1,3}|iv|v|[0-9]+)/);
  if (part) {
    const roman = /** @type {Record<string, number>} */ ({ i: 1, ii: 2, iii: 3, iv: 4, v: 5 });
    const n = roman[part[1]] ?? parseInt(part[1], 10);
    return 100 * (Number.isNaN(n) ? 999 : n);
  }
  const chapter = lower.match(/^chapter[_-]?(\d+)/);
  if (chapter) {
    const n = parseInt(chapter[1], 10);
    return 100 * Math.ceil(n / 10) + ((n - 1) % 10) + 1;
  }
  const appendix = lower.match(/^appendix[_-]?([a-z])/);
  if (appendix) return 1000 + appendix[1].charCodeAt(0) - 96;
  if (lower.startsWith('acknowledgment') || lower.startsWith('afterword')) return 1100;
  if (lower.startsWith('bibliography') || lower.startsWith('reference')) return 1110;
  if (lower.startsWith('index')) return 1120;
  return 9000;
}

/** @param {string} a @param {string} b */
export function sortChapterFilenames(a, b) {
  return chapterKey(a) - chapterKey(b) || (a < b ? -1 : a > b ? 1 : 0);
}
