import { expect, test } from '@playwright/test';
import { checkPhoneColumn, findPhoneColumnProblem } from '../../src/index.js';
import { goodPage, offCentreShellPage, phoneColumnPage, stretchedShellPage } from '../fixtures/pages.js';

test.use({ viewport: { width: 1280, height: 800 } });

test('a centred column no wider than the limit passes', async ({ page }) => {
  await page.setContent(phoneColumnPage);

  expect(await findPhoneColumnProblem(page, 480)).toBeNull();
  await checkPhoneColumn(page, 480, 'column');
  expect(test.info().errors).toEqual([]);
});

test('a page without the shell mark fails', async ({ page }) => {
  await page.setContent(goodPage);

  expect(await findPhoneColumnProblem(page, 480)).toEqual({ reason: 'no element marked [data-ligeirinho-shell]' });
});

test('a shell that stretches to the screen fails', async ({ page }) => {
  await page.setContent(stretchedShellPage);

  expect(await findPhoneColumnProblem(page, 480)).toEqual({
    reason: 'the app is 1280px wide, over the 480px phone column',
  });
});

test('a shell stuck to one side fails', async ({ page }) => {
  await page.setContent(offCentreShellPage);

  expect(await findPhoneColumnProblem(page, 480)).toEqual({
    reason: 'the app is off centre: 0px on the left, 800px on the right',
  });
});
