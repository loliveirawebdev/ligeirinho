import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { InvalidLayoutConfig, readLayoutConfig } from '../src/index.js';

function withConfig<T>(yaml: string | null, read: (rootDir: string) => T): T {
  const rootDir = mkdtempSync(path.join(tmpdir(), 'ligeirinho-layout-'));
  try {
    if (yaml !== null) {
      writeFileSync(path.join(rootDir, '.ligeirinho.yml'), yaml);
    }
    return read(rootDir);
  } finally {
    rmSync(rootDir, { recursive: true, force: true });
  }
}

test('no config file: responsive at 390, 768 and 1280', () => {
  expect(withConfig(null, readLayoutConfig)).toEqual({ target: 'responsive', widths: [390, 768, 1280] });
});

test('responsive takes preview.widths', () => {
  const yaml = 'version: 1\n\npreview:\n  widths: 375,1024  # two only\n\nlayout:\n  target: responsive\n';

  expect(withConfig(yaml, readLayoutConfig)).toEqual({ target: 'responsive', widths: [375, 1024] });
});

test('mobile without widths: phone widths, locked at 1280 to a 480px column', () => {
  const yaml = 'layout:\n  target: mobile   # phones only\n';

  expect(withConfig(yaml, readLayoutConfig)).toEqual({
    target: 'mobile',
    widths: [360, 390, 430],
    locked: { widths: [1280], maxWidth: 480 },
  });
});

test('mobile keeps the widths the project chose', () => {
  const yaml = 'preview:\n  widths: 320,390\nlayout:\n  target: mobile\n';

  expect(withConfig(yaml, readLayoutConfig).widths).toEqual([320, 390]);
});

test('finds the file in a parent directory', () => {
  const read = (rootDir: string) => {
    const nested = path.join(rootDir, 'apps', 'e2e');
    mkdirSync(nested, { recursive: true });
    return readLayoutConfig(nested);
  };

  expect(withConfig('layout:\n  target: mobile\n', read).target).toBe('mobile');
});

test('a mobile-only project with a tablet width is refused', () => {
  const yaml = 'preview:\n  widths: 390,768,1280\nlayout:\n  target: mobile\n';

  expect(() => withConfig(yaml, readLayoutConfig)).toThrow('it has 768, 1280.');
});

test('an unknown target is refused', () => {
  expect(() => withConfig('layout:\n  target: tablet\n', readLayoutConfig)).toThrow(InvalidLayoutConfig);
});
