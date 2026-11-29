import { isRecord, parseJson } from '../_shared/local-tool';

export function summarizeJson(text: string): string {
  const summary = { objects: 0, arrays: 0, keys: 0, strings: 0, numbers: 0, booleans: 0, nulls: 0, maxDepth: 0 };
  const remaining: { value: unknown; depth: number }[] = [{ value: parseJson(text), depth: 0 }];

  while (remaining.length > 0) {
    const { value, depth } = remaining.pop()!;
    summary.maxDepth = Math.max(summary.maxDepth, depth);

    if (Array.isArray(value)) {
      summary.arrays++;
      for (const item of value) {
        remaining.push({ value: item, depth: depth + 1 });
      }
    }
    else if (isRecord(value)) {
      summary.objects++;
      const values = Object.values(value);
      summary.keys += values.length;
      for (const item of values) {
        remaining.push({ value: item, depth: depth + 1 });
      }
    }
    else if (value === null) {
      summary.nulls++;
    }
    else if (typeof value === 'string') {
      summary.strings++;
    }
    else if (typeof value === 'number') {
      summary.numbers++;
    }
    else {
      summary.booleans++;
    }
  }

  return JSON.stringify(summary, null, 2);
}
