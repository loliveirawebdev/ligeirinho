import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** `responsive`: phones, tablets and desktops. `mobile`: phones only, the app locked to a phone column elsewhere. */
export type LayoutTarget = 'responsive' | 'mobile';

/** Wide screens a mobile-only app is checked at, to prove it stays a phone column there. */
export interface LockedLayout {
  readonly widths: readonly number[];
  /** The widest the app may be, in px (the template's `--app-phone-column`, 30rem). */
  readonly maxWidth: number;
}

/** What `.ligeirinho.yml` says about the screens, ready to hand to `responsiveChecks`. */
export interface LayoutConfig {
  readonly target: LayoutTarget;
  /** `preview.widths`, or the target's default. */
  readonly widths: readonly number[];
  /** Only for `mobile`. */
  readonly locked?: LockedLayout;
}

export const RESPONSIVE_WIDTHS: readonly number[] = [390, 768, 1280];
/** A small Android, an iPhone, a large iPhone. */
export const MOBILE_WIDTHS: readonly number[] = [360, 390, 430];
export const MOBILE_LOCKED_LAYOUT: LockedLayout = { widths: [1280], maxWidth: 480 };

export class InvalidLayoutConfig extends Error {
  constructor(problem: string) {
    super(`.ligeirinho.yml: ${problem}`);
    this.name = 'InvalidLayoutConfig';
  }
}

/** `key: value  # comment` lines inside the `section:` block of a two-level YAML file. */
function readSection(yaml: string, section: string): Map<string, string> {
  const values = new Map<string, string>();
  let inSection = false;
  for (const line of yaml.split('\n')) {
    const withoutComment = line.replace(/\s+#.*$/, '');
    if (/^\S/.test(withoutComment)) {
      inSection = withoutComment.trim() === `${section}:`;
      continue;
    }
    const entry = /^\s+([\w-]+):\s*(.*)$/.exec(withoutComment);
    if (inSection && entry !== null) {
      values.set(entry[1] ?? '', (entry[2] ?? '').trim());
    }
  }
  return values;
}

function toTarget(value: string | undefined): LayoutTarget {
  if (value === undefined || value === '' || value === 'responsive') {
    return 'responsive';
  }
  if (value === 'mobile') {
    return 'mobile';
  }
  throw new InvalidLayoutConfig(`layout.target must be responsive or mobile, got "${value}".`);
}

function toWidths(value: string | undefined): number[] {
  return (value ?? '')
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((item) => Number(item.trim()))
    .filter((width) => Number.isInteger(width) && width > 0);
}

const CONFIG_FILE = '.ligeirinho.yml';

/** The nearest `.ligeirinho.yml` from `startDir` up, or null. */
function findConfigFile(startDir: string): string | null {
  let directory = path.resolve(startDir);
  for (;;) {
    const candidate = path.join(directory, CONFIG_FILE);
    if (existsSync(candidate)) {
      return candidate;
    }
    const parent = path.dirname(directory);
    if (parent === directory) {
      return null;
    }
    directory = parent;
  }
}

/**
 * Reads `layout.target` and `preview.widths` from the nearest `.ligeirinho.yml`, looking in `startDir` (default: the
 * working directory) and up. Without the file or the keys: responsive at 390, 768 and 1280.
 *
 * @throws InvalidLayoutConfig when `layout.target` is neither `responsive` nor `mobile`, or when a mobile-only
 * project lists a `preview.widths` wider than its phone column.
 */
export function readLayoutConfig(startDir: string = process.cwd()): LayoutConfig {
  const configFile = findConfigFile(startDir);
  const yaml = configFile === null ? '' : readFileSync(configFile, 'utf8');
  const target = toTarget(readSection(yaml, 'layout').get('target'));
  const widths = toWidths(readSection(yaml, 'preview').get('widths'));
  if (target === 'mobile') {
    const tooWide = widths.filter((width) => width > MOBILE_LOCKED_LAYOUT.maxWidth);
    if (tooWide.length > 0) {
      throw new InvalidLayoutConfig(
        `layout.target is mobile, so preview.widths lists phones only (up to ${MOBILE_LOCKED_LAYOUT.maxWidth}); ` +
          `it has ${tooWide.join(', ')}.`,
      );
    }
    return { target, widths: widths.length > 0 ? widths : MOBILE_WIDTHS, locked: MOBILE_LOCKED_LAYOUT };
  }
  return { target, widths: widths.length > 0 ? widths : RESPONSIVE_WIDTHS };
}
