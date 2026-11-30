import MarkdownIt from 'markdown-it';
import { parseCsvRows } from '../csv-to-json/csv-to-json.models';
import { TEXT_LIMIT, parseJson } from '../_shared/local-tool';

export function duplicateLines(text: string): string {
  const counts = new Map<string, number>();
  for (const line of text.split(/\r\n|\n|\r/)) {
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  return JSON.stringify(
    [...counts].filter(([, count]) => count > 1).map(([line, count]) => ({ line, count })),
    null,
    2,
  );
}

export function characterFrequency(text: string): string {
  const counts = new Map<string, number>();
  for (const character of text) {
    counts.set(character, (counts.get(character) ?? 0) + 1);
  }
  return JSON.stringify(
    [...counts].sort((a, b) => b[1] - a[1]).map(([character, count]) => ({ character, count })),
    null,
    2,
  );
}

export function jsonLeafPaths(text: string): string {
  const result: string[] = [];
  const remaining = [{ value: parseJson(text), path: '' }];
  let outputSize = 2;
  while (remaining.length) {
    const { path, value } = remaining.pop()!;
    const children = value !== null && typeof value === 'object' ? Object.entries(value) : [];
    if (!children.length) {
      outputSize += JSON.stringify(path).length + 4;
      if (outputSize > TEXT_LIMIT) {
        throw new Error('tools.local.errors.textTooLarge');
      }
      result.push(path);
    }
    for (let i = children.length - 1; i >= 0; i--) {
      const [key, child] = children[i];
      remaining.push({ value: child, path: `${path}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}` });
    }
  }
  return JSON.stringify(result, null, 2);
}

export function transposeCsv(text: string): string {
  const rows = parseCsvRows(text);
  const encodeCell = (cell: string) => cell === '' || /[,"\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
  if (rows.some(row => row.length !== rows[0].length)) {
    throw new Error('tools.csv-to-json.errors.rowLength');
  }
  return (rows[0] ?? []).map((_, column) => rows.map(row => encodeCell(row[column])).join(',')).join('\n');
}

const markdown = new MarkdownIt();
export function markdownOutline(text: string): string {
  const tokens = markdown.parse(text, {});
  return tokens.flatMap((token, index) => {
    if (token.type !== 'heading_open') {
      return [];
    }
    const label = tokens[index + 1].children?.map(child =>
      ['softbreak', 'hardbreak'].includes(child.type) ? ' ' : child.content).join('') ?? '';
    return [`${'#'.repeat(Number(token.tag.slice(1)))} ${label}`];
  }).join('\n');
}
