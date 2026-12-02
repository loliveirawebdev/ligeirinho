import { type Page, expect, test } from '@playwright/test';
import { findColumnLayoutChanges, readColumnLayout } from '../../src/index.js';
import {
  containerQueryInColumnPage,
  goodPage,
  phoneColumnPage,
  viewportQueryInColumnPage,
  viewportSizedButtonPage,
} from '../fixtures/pages.js';

async function layoutsOf(page: Page, html: string) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.setContent(html);
  const wide = await readColumnLayout(page);
  await page.setViewportSize({ width: 480, height: 800 });
  await page.setContent(html);
  const phone = await readColumnLayout(page);
  if (wide === null || phone === null) {
    throw new Error('no shell');
  }
  return { wide, phone };
}

test('a column that only adapts to itself matches the phone', async ({ page }) => {
  for (const html of [phoneColumnPage, containerQueryInColumnPage]) {
    const { wide, phone } = await layoutsOf(page, html);
    expect(findColumnLayoutChanges(wide, phone)).toEqual([]);
  }
});

test('a viewport query that shows an element inside the column is a change', async ({ page }) => {
  const { wide, phone } = await layoutsOf(page, viewportQueryInColumnPage);

  expect(findColumnLayoutChanges(wide, phone)).toEqual([
    { reason: '4 elements shown on the wide screen, 2 on the phone (first different: <nav.side> "Members")' },
  ]);
});

test('a viewport query that resizes an element inside the column is a change', async ({ page }) => {
  const { wide, phone } = await layoutsOf(page, viewportSizedButtonPage);
  const [change] = findColumnLayoutChanges(wide, phone);

  expect(change?.reason).toMatch(/^<button\.grow> "Continue": \d+×64 at \d+,\d+ on the wide screen, \d+×44 at/);
});

test('without a shell there is no layout to compare', async ({ page }) => {
  await page.setContent(goodPage);

  expect(await readColumnLayout(page)).toBeNull();
});
