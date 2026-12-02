import { type Page, expect } from '@playwright/test';
import { APP_SHELL_SELECTOR } from './phone-column.js';

/** One element's layout box inside the shell, transforms ignored (a spinning icon keeps its box). */
export interface ColumnBox {
  readonly element: string;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** Every visible element of the shell, in document order. Null without a shell. */
export interface ColumnLayout {
  readonly width: number;
  readonly boxes: readonly ColumnBox[];
}

export interface ColumnLayoutChange {
  readonly reason: string;
}

const PIXEL_TOLERANCE = 1;
const MAX_REPORTED = 3;

/** The layout of the element marked `data-ligeirinho-shell`, relative to it. */
export async function readColumnLayout(page: Page): Promise<ColumnLayout | null> {
  return page.evaluate((selector) => {
    const shell = document.querySelector<HTMLElement>(selector);
    if (shell === null) {
      return null;
    }
    const describe = (element: HTMLElement): string => {
      const classes = [...element.classList].slice(0, 2).map((name) => `.${name}`).join('');
      const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 30);
      return `<${element.localName}${classes}>${text === '' ? '' : ` "${text}"`}`;
    };
    // offset* are layout boxes relative to the offsetParent; one outside the shell is measured from the shell.
    const fromShell = (element: HTMLElement): { left: number; top: number } => {
      const parent = element.offsetParent;
      const insideShell = parent !== null && parent !== shell && shell.contains(parent);
      return parent === shell || insideShell
        ? { left: element.offsetLeft, top: element.offsetTop }
        : { left: element.offsetLeft - shell.offsetLeft, top: element.offsetTop - shell.offsetTop };
    };
    const boxes = [...shell.querySelectorAll<HTMLElement>('*')]
      .filter((element) => element instanceof HTMLElement && element.offsetParent !== null)
      .filter((element) => element.offsetWidth > 0 || element.offsetHeight > 0)
      .map((element) => ({
        element: describe(element),
        ...fromShell(element),
        width: element.offsetWidth,
        height: element.offsetHeight,
      }));
    return { width: shell.offsetWidth, boxes };
  }, APP_SHELL_SELECTOR);
}

function moved(wide: ColumnBox, phone: ColumnBox): boolean {
  return (
    Math.abs(wide.left - phone.left) > PIXEL_TOLERANCE ||
    Math.abs(wide.top - phone.top) > PIXEL_TOLERANCE ||
    Math.abs(wide.width - phone.width) > PIXEL_TOLERANCE ||
    Math.abs(wide.height - phone.height) > PIXEL_TOLERANCE
  );
}

function formatBox(box: ColumnBox): string {
  return `${box.width}×${box.height} at ${box.left},${box.top}`;
}

/**
 * How the column on a wide screen differs from the same column on a phone as wide as it: other elements shown, or
 * the same ones laid out elsewhere. Either means a viewport media query or a BreakpointObserver reached inside the
 * column. Empty when they match.
 */
export function findColumnLayoutChanges(wide: ColumnLayout, phone: ColumnLayout): ColumnLayoutChange[] {
  if (Math.abs(wide.width - phone.width) > PIXEL_TOLERANCE) {
    return [{ reason: `the column is ${wide.width}px wide on the wide screen and ${phone.width}px on the phone` }];
  }
  if (wide.boxes.length !== phone.boxes.length) {
    return [
      {
        reason:
          `${wide.boxes.length} elements shown on the wide screen, ${phone.boxes.length} on the phone ` +
          `(first different: ${firstDifferentElement(wide, phone)})`,
      },
    ];
  }
  return wide.boxes
    .map((wideBox, index) => ({ wideBox, phoneBox: phone.boxes[index] }))
    .filter(
      (pair): pair is { wideBox: ColumnBox; phoneBox: ColumnBox } =>
        pair.phoneBox !== undefined && moved(pair.wideBox, pair.phoneBox),
    )
    .slice(0, MAX_REPORTED)
    .map(({ wideBox, phoneBox }) => ({
      reason: `${wideBox.element}: ${formatBox(wideBox)} on the wide screen, ${formatBox(phoneBox)} on the phone`,
    }));
}

function firstDifferentElement(wide: ColumnLayout, phone: ColumnLayout): string {
  const index = wide.boxes.findIndex((box, position) => box.element !== phone.boxes[position]?.element);
  const position = index === -1 ? Math.min(wide.boxes.length, phone.boxes.length) : index;
  return wide.boxes[position]?.element ?? phone.boxes[position]?.element ?? 'none';
}

export interface ColumnComparison {
  /** The scenario's render page, opened again at the phone width. */
  readonly url: string;
  /** The column's width: the phone the wide screen is compared with. */
  readonly maxWidth: number;
  /** Waits until the reopened page is ready to measure. */
  readonly waitUntilReady: (page: Page) => Promise<void>;
}

/**
 * Soft assertion: the column looks the same on the current (wide) viewport as on a phone exactly as wide as the
 * column (rules/responsive.md "Mobile only"). Reopens `url` at that width, then puts the viewport back.
 */
export async function checkColumnMatchesPhone(
  page: Page,
  { url, maxWidth, waitUntilReady }: ColumnComparison,
  label: string = page.url(),
): Promise<void> {
  const wideViewport = page.viewportSize();
  const wide = await readColumnLayout(page);
  if (wideViewport === null || wide === null) {
    return;
  }
  await page.setViewportSize({ width: maxWidth, height: wideViewport.height });
  await page.goto(url);
  await waitUntilReady(page);
  // A phone's scrollbar would narrow the column; the wide screen's sits outside it.
  const scrollbar = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);
  if (scrollbar > 0) {
    await page.setViewportSize({ width: maxWidth + scrollbar, height: wideViewport.height });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }
  const phone = await readColumnLayout(page);
  await page.setViewportSize(wideViewport);
  const changes = phone === null ? [] : findColumnLayoutChanges(wide, phone);
  const message =
    changes.length === 0
      ? `[${label}] the column matches the phone`
      : `[${label}] the column changes on a wide screen (a viewport media query or BreakpointObserver inside it; ` +
        `use container queries):\n${changes.map((change) => `  ${change.reason}`).join('\n')}`;
  expect.soft(changes, message).toEqual([]);
}
