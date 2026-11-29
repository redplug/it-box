import { describe, expect, it } from 'vitest';
import { toolGuides } from './tool-guides';
import { tools } from '@/tools';

describe('tool guides coverage', () => {
  it('has a guide for every tool path', () => {
    const missing = tools.map(tool => tool.path).filter(path => !(path in toolGuides));
    expect(missing, `Tools without a guide (${missing.length}):\n${missing.join('\n')}`).toEqual([]);
  });
});

const translations = import.meta.glob<Record<string, (typeof toolGuides)[string]>>('./tool-guide-translations/*.json', {
  import: 'default',
  eager: true,
});

const requiredLocales = Object.keys(import.meta.glob('../../locales/*.yml'))
  .map(path => path.split('/').at(-1)!.replace(/\.yml$/, ''))
  .filter(locale => locale !== 'ko');

it.each(requiredLocales)('preserves each guide section in %s', (locale) => {
  const localized = translations[`./tool-guide-translations/tool-guide-${locale}.json`];
  expect(Object.keys(localized).sort()).toEqual(Object.keys(toolGuides).sort());
  for (const [path, original] of Object.entries(toolGuides)) {
    const translated = localized[path];
    expect(Object.keys(translated).sort(), path).toEqual(Object.keys(original).sort());
    expect(translated.steps.length, path).toBe(original.steps.length);
    expect(translated.background?.length, path).toBe(original.background?.length);
    expect(translated.faq?.length, path).toBe(original.faq?.length);
    expect(translated.purpose.trim(), path).not.toBe('');
    expect(translated.safety.trim(), path).not.toBe('');
  }
});
