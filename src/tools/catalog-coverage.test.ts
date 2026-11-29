import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import process from 'node:process';
import { expect, it } from 'vitest';
import { tools } from './index';

interface TestSuite {
  suites?: TestSuite[]
  specs?: { file: string; title: string }[]
}

function listedCases(suite: TestSuite): string[] {
  return [
    ...(suite.specs ?? []).map(spec => `${spec.file}\t${spec.title}`),
    ...(suite.suites ?? []).flatMap(listedCases),
  ];
}

it('assigns a runnable browser scenario to every registered route', () => {
  const rows = readFileSync('docs/tool-coverage.tsv', 'utf8').trim().split('\n').slice(1);
  const require = createRequire(import.meta.url);
  const inventory = execFileSync(process.execPath, [
    require.resolve('@playwright/test/cli'), 'test', '--list', '--project=chromium', '--reporter=json',
  ], { encoding: 'utf8', maxBuffer: 4_000_000 });
  const cases = new Set(listedCases(JSON.parse(inventory)));

  expect(rows.map(row => row.split('\t')[0])).toEqual(tools.map(tool => tool.path).sort());
  for (const row of rows) {
    const [path, file, scenario] = row.split('\t');
    expect(cases.has(`${file}\t${scenario}`), path).toBe(true);
  }
});
