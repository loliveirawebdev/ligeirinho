import { type Page, expect } from '@playwright/test';

/** The element a mobile-only app keeps its screens in (the template marks `app-root` with it). */
export const APP_SHELL_SELECTOR = '[data-ligeirinho-shell]';

export interface PhoneColumnProblem {
  readonly reason: string;
}

const PIXEL_TOLERANCE = 1;

/**
 * What keeps the app from being a phone-wide column centred on a wide screen: no element marked
 * `data-ligeirinho-shell`, one wider than `maxWidth`, or one off centre. Null when it is locked.
 */
export async function findPhoneColumnProblem(page: Page, maxWidth: number): Promise<PhoneColumnProblem | null> {
  const shell = await page.evaluate((selector) => {
    const element = document.querySelector(selector);
    if (element === null) {
      return null;
    }
    const box = element.getBoundingClientRect();
    return { left: box.left, width: box.width, right: document.documentElement.clientWidth - box.right };
  }, APP_SHELL_SELECTOR);
  if (shell === null) {
    return { reason: `no element marked ${APP_SHELL_SELECTOR}` };
  }
  if (shell.width > maxWidth + PIXEL_TOLERANCE) {
    return { reason: `the app is ${Math.round(shell.width)}px wide, over the ${maxWidth}px phone column` };
  }
  if (Math.abs(shell.left - shell.right) > PIXEL_TOLERANCE) {
    return {
      reason: `the app is off centre: ${Math.round(shell.left)}px on the left, ${Math.round(shell.right)}px on the right`,
    };
  }
  return null;
}

/** Soft assertion: the app stays a centred column at most `maxWidth` wide (rules/responsive.md "Mobile only"). */
export async function checkPhoneColumn(page: Page, maxWidth: number, label: string = page.url()): Promise<void> {
  const problem = await findPhoneColumnProblem(page, maxWidth);
  const message = problem === null ? `[${label}] locked to the phone column` : `[${label}] not locked: ${problem.reason}`;
  expect.soft(problem, message).toBeNull();
}
