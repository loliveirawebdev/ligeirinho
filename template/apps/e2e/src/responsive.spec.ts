import { APP_SHELL_SELECTOR, readLayoutConfig, responsiveChecks } from '@ligeirinho/e2e-kit';
import { expect, test } from '@playwright/test';

// Every previewer scenario, at every width of .ligeirinho.yml and both themes: no horizontal scroll, nothing
// clipped, touch targets of at least 40 px, icons drawn as icons and no axe violations (rules/responsive.md). A
// mobile-only app (layout.target: mobile) is checked at phone widths, then at 1280, where it must stay a phone
// column. The screenshots are for the visual review (rules/design.md "The review"): open them, don't just trust
// the checks.
const layout = readLayoutConfig();

test('the app is built for the layout in .ligeirinho.yml', async ({ page }) => {
  await page.goto('/__preview');
  // LAYOUT_TARGET in apps/web/src/app/layout-target.ts must say the same.
  await expect(page.locator(APP_SHELL_SELECTOR)).toHaveAttribute('data-layout', layout.target);
});

responsiveChecks({
  previewPath: '/__preview',
  widths: layout.widths,
  ...(layout.locked === undefined ? {} : { locked: layout.locked }),
  themes: ['light', 'dark'],
  screenshotsDir: 'test-results/screens',
});
