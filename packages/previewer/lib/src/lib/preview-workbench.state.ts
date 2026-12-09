import type { PreviewNavigation, PreviewTheme, PreviewViewport } from './preview-options';
import type { PreviewEntrySummary } from './scenario-registry';

/** Everything the workbench shows, kept in the URL so a reload or a shared link opens the same view. */
export interface WorkbenchState {
  readonly entryId: string | null;
  readonly scenarioName: string | null;
  readonly width: number;
  readonly height: number;
  readonly theme: PreviewTheme;
  /** `fit` scales the frame down to the canvas; a number is a fixed scale (1 = 100 %). */
  readonly zoom: WorkbenchZoom;
  readonly play: boolean;
}

export type WorkbenchZoom = 'fit' | number;

export interface ScenarioReference {
  readonly entryId: string;
  readonly scenarioName: string;
}

export interface RulerTick {
  /** Distance from the frame's origin on screen, in px (already scaled by the zoom). */
  readonly offset: number;
  readonly value: number;
  readonly labeled: boolean;
}

export const MINIMUM_FRAME_SIZE = 240;
export const MAXIMUM_FRAME_SIZE = 3840;
export const ZOOM_LEVELS: readonly number[] = [0.25, 0.5, 0.75, 1, 1.25, 1.5];
const DEFAULT_VIEWPORT: PreviewViewport = { label: 'iPhone 15', width: 390, height: 844 };

/** Reads the workbench state from the query string; anything missing or invalid falls back to a default. */
export function readWorkbenchState(
  query: { get(name: string): string | null },
  defaultViewport: PreviewViewport | undefined,
): WorkbenchState {
  const viewport = defaultViewport ?? DEFAULT_VIEWPORT;
  return {
    entryId: query.get('entry'),
    scenarioName: query.get('scenario'),
    width: readSize(query.get('w'), viewport.width),
    height: readSize(query.get('h'), viewport.height),
    theme: query.get('theme') === 'dark' ? 'dark' : 'light',
    zoom: readZoom(query.get('zoom')),
    play: query.get('play') !== '0',
  };
}

/** The query parameters of a state, ready for `router.navigate`. */
export function toQueryParameters(state: WorkbenchState): Record<string, string> {
  return {
    entry: state.entryId ?? '',
    scenario: state.scenarioName ?? '',
    w: String(state.width),
    h: String(state.height),
    theme: state.theme,
    zoom: String(state.zoom),
    play: state.play ? '1' : '0',
  };
}

export function clampSize(size: number): number {
  if (!Number.isFinite(size)) {
    return MINIMUM_FRAME_SIZE;
  }
  return Math.min(MAXIMUM_FRAME_SIZE, Math.max(MINIMUM_FRAME_SIZE, Math.round(size)));
}

/** The scale the frame is drawn at: `fit` shrinks it to the available space but never enlarges it. */
export function resolveScale(
  zoom: WorkbenchZoom,
  frame: { readonly width: number; readonly height: number },
  available: { readonly width: number; readonly height: number },
): number {
  if (zoom !== 'fit') {
    return zoom;
  }
  if (available.width <= 0 || available.height <= 0) {
    return 1;
  }
  return Math.min(1, available.width / frame.width, available.height / frame.height);
}

/** Ruler marks from 0 up to `length` CSS px; denser at high zoom, sparser when zoomed out. */
export function rulerTicks(length: number, scale: number): RulerTick[] {
  const step = scale >= 0.75 ? 50 : scale >= 0.4 ? 100 : 200;
  const ticks: RulerTick[] = [];
  for (let value = 0; value <= length; value += step) {
    ticks.push({ offset: value * scale, value, labeled: value % (step * 2) === 0 });
  }
  return ticks;
}

/** The entries whose title, path or scenario names contain the search text, keeping only the matching scenarios. */
export function filterEntries(entries: readonly PreviewEntrySummary[], search: string): PreviewEntrySummary[] {
  const needle = search.trim().toLowerCase();
  if (needle === '') {
    return [...entries];
  }
  return entries.flatMap((entry) => {
    if ([...entry.path, entry.title].some((label) => label.toLowerCase().includes(needle))) {
      return [entry];
    }
    const scenarios = entry.scenarios.filter((scenarioName) => scenarioName.toLowerCase().includes(needle));
    return scenarios.length > 0 ? [{ ...entry, scenarios }] : [];
  });
}

/** Every scenario in display order, for arrow-key navigation. */
export function flattenScenarios(entries: readonly PreviewEntrySummary[]): ScenarioReference[] {
  return entries.flatMap((entry) => entry.scenarios.map((scenarioName) => ({ entryId: entry.id, scenarioName })));
}

/** The selected scenario if it exists, otherwise the first one. */
export function resolveSelection(
  entries: readonly PreviewEntrySummary[],
  entryId: string | null,
  scenarioName: string | null,
): ScenarioReference | null {
  const entry = entries.find((candidate) => candidate.id === entryId);
  if (entry !== undefined && scenarioName !== null && entry.scenarios.includes(scenarioName)) {
    return { entryId: entry.id, scenarioName };
  }
  return flattenScenarios(entries)[0] ?? null;
}

/** The preset matching the frame size, if any (rotated presets match too). */
export function matchingViewport(
  viewports: readonly PreviewViewport[],
  width: number,
  height: number,
): PreviewViewport | undefined {
  return viewports.find(
    (viewport) =>
      (viewport.width === width && viewport.height === height) ||
      (viewport.width === height && viewport.height === width),
  );
}

function readSize(parameter: string | null, fallback: number): number {
  const size = Number(parameter);
  return parameter === null || parameter === '' || !Number.isFinite(size) ? fallback : clampSize(size);
}

function readZoom(parameter: string | null): WorkbenchZoom {
  const zoom = Number(parameter);
  return ZOOM_LEVELS.includes(zoom) ? zoom : 'fit';
}

/** A piece of a label, marked when it matches the search. */
export interface LabelPart {
  readonly text: string;
  readonly match: boolean;
}

/**
 * A step of the scenario tree: an app, a menu section, a menu item, a screen. A screen with scenarios carries its
 * `entry`; any node can hold more nodes under it (a list's detail, the detail's dialog), however deep.
 */
export interface TreeNode {
  readonly key: string;
  readonly name: string;
  readonly label: readonly LabelPart[];
  readonly entry: EntryNode | undefined;
  readonly children: readonly TreeNode[];
  /** What it holds, shown next to it: its scenarios and the nodes under it. */
  readonly count: number;
}

export interface EntryNode {
  readonly id: string;
  readonly title: string;
  readonly scenarios: readonly ScenarioNode[];
}

export interface ScenarioNode {
  readonly key: string;
  readonly entryId: string;
  readonly scenarioName: string;
  readonly label: readonly LabelPart[];
  readonly hasPlay: boolean;
}

export interface ScenarioMatch extends ScenarioReference {
  readonly key: string;
  readonly entryTitle: string;
  /** The entry's path, `›` between its steps. */
  readonly where: string;
}

/** The tree key of a node, from its steps (its path plus its own name). */
export function nodeKey(steps: readonly string[]): string {
  return `node:${JSON.stringify(steps)}`;
}

export function scenarioKey(reference: ScenarioReference): string {
  return `scenario:${reference.entryId}:${reference.scenarioName}`;
}

/** What the tree is built from: an entry's place (`path` + `title`). */
interface Placed {
  readonly path: readonly string[];
  readonly title: string;
}

interface Branch<TEntry> {
  readonly name: string;
  entry: TEntry | undefined;
  readonly children: Branch<TEntry>[];
}

/** The entries as a tree by their steps, every level in the order its nodes first appear. */
function growTree<TEntry extends Placed>(entries: readonly TEntry[]): Branch<TEntry>[] {
  const roots: Branch<TEntry>[] = [];
  for (const entry of entries) {
    let level = roots;
    let node: Branch<TEntry> | undefined;
    for (const name of [...entry.path, entry.title]) {
      node = level.find((candidate) => candidate.name === name);
      if (node === undefined) {
        node = { name, entry: undefined, children: [] };
        level.push(node);
      }
      level = node.children;
    }
    if (node !== undefined) {
      node.entry = entry;
    }
  }
  return roots;
}

/** A level sorted like `navigation`: the listed nodes in its order, then the rest as they were. */
function sortLevel<TEntry>(level: readonly Branch<TEntry>[], navigation: PreviewNavigation): Branch<TEntry>[] {
  const labels = navigation.map((item) => (typeof item === 'string' ? item : item.label));
  const rank = (node: Branch<TEntry>): number => {
    const index = labels.indexOf(node.name);
    return index === -1 ? labels.length : index;
  };
  // Array.prototype.sort is stable: unlisted nodes keep their order.
  return [...level].sort((a, b) => rank(a) - rank(b));
}

function childNavigation(navigation: PreviewNavigation, name: string): PreviewNavigation {
  const item = navigation.find((candidate) => typeof candidate !== 'string' && candidate.label === name);
  return item === undefined || typeof item === 'string' ? [] : (item.children ?? []);
}

/**
 * The entries in the order of the app's navigation, at every level of their path: the tree read top-down, a screen
 * before what sits under it. What `navigation` doesn't list keeps its order, after what it does.
 */
export function orderByNavigation<TEntry extends Placed>(
  entries: readonly TEntry[],
  navigation: PreviewNavigation,
): TEntry[] {
  const walk = (level: readonly Branch<TEntry>[], levelNavigation: PreviewNavigation): TEntry[] =>
    sortLevel(level, levelNavigation).flatMap((node) => [
      ...(node.entry === undefined ? [] : [node.entry]),
      ...walk(node.children, childNavigation(levelNavigation, node.name)),
    ]);
  return walk(growTree(entries), navigation);
}

/** An entry whose place leaves the app's navigation: a step the menu doesn't have at that level. */
export interface OffNavigationEntry {
  readonly id: string;
  readonly path: readonly string[];
  readonly unknownStep: string;
}

/**
 * The entries whose place (`path` + `title`) doesn't follow `navigation` while it goes: every step must be an item
 * of the menu at its level until the menu has nothing under that item; from there on (a list's detail, its dialog)
 * the screens are free. Empty when the previewer mirrors the navigation.
 */
export function offNavigation(
  entries: readonly (Placed & { readonly id: string })[],
  navigation: PreviewNavigation,
): OffNavigationEntry[] {
  return entries.flatMap((entry) => {
    let level = navigation;
    for (const step of [...entry.path, entry.title]) {
      if (level.length === 0) {
        return [];
      }
      const item = level.find((candidate) => (typeof candidate === 'string' ? candidate : candidate.label) === step);
      if (item === undefined) {
        return [{ id: entry.id, path: [...entry.path], unknownStep: step }];
      }
      level = typeof item === 'string' ? [] : (item.children ?? []);
    }
    return [];
  });
}

/** The sidebar tree of the entries that match the search: their path's steps, then the screen and its scenarios. */
export function buildScenarioTree(
  entries: readonly PreviewEntrySummary[],
  search: string,
  hasPlay: (reference: ScenarioReference) => boolean,
): TreeNode[] {
  const toNode = (branch: Branch<PreviewEntrySummary>, parentSteps: readonly string[]): TreeNode => {
    const steps = [...parentSteps, branch.name];
    const children = branch.children.map((child) => toNode(child, steps));
    const entry = branch.entry;
    const entryNode: EntryNode | undefined =
      entry === undefined
        ? undefined
        : {
            id: entry.id,
            title: entry.title,
            scenarios: entry.scenarios.map((scenarioName) => {
              const reference = { entryId: entry.id, scenarioName };
              return {
                key: scenarioKey(reference),
                ...reference,
                label: highlight(scenarioName, search),
                hasPlay: hasPlay(reference),
              };
            }),
          };
    return {
      key: nodeKey(steps),
      name: branch.name,
      label: highlight(branch.name, search),
      entry: entryNode,
      children,
      count: (entryNode?.scenarios.length ?? 0) + children.length,
    };
  };
  return growTree(filterEntries(entries, search)).map((branch) => toNode(branch, []));
}

/** Every node key from the top down to an entry's own node. */
function stepKeys(entry: Placed): string[] {
  const steps = [...entry.path, entry.title];
  return steps.map((_, index) => nodeKey(steps.slice(0, index + 1)));
}

/** The node keys that must be open to show a scenario: every step of its path and its screen. */
export function pathKeys(entries: readonly PreviewEntrySummary[], reference: ScenarioReference | null): string[] {
  const entry = entries.find((candidate) => candidate.id === reference?.entryId);
  return entry === undefined ? [] : stepKeys(entry);
}

/** Every node key, for "expand all". */
export function groupKeys(entries: readonly PreviewEntrySummary[]): string[] {
  return [...new Set(entries.flatMap(stepKeys))];
}

/**
 * Scenarios for the quick switcher: every word of the query must appear in "path title scenario", in any order.
 * An empty query lists the first ones.
 */
export function searchScenarios(
  entries: readonly PreviewEntrySummary[],
  query: string,
  limit: number,
): ScenarioMatch[] {
  const words = query.toLowerCase().split(/\s+/).filter((word) => word !== '');
  const matches: ScenarioMatch[] = [];
  for (const entry of entries) {
    for (const scenarioName of entry.scenarios) {
      const haystack = `${entry.path.join(' ')} ${entry.title} ${entry.id} ${scenarioName}`.toLowerCase();
      if (words.every((word) => haystack.includes(word))) {
        const reference = { entryId: entry.id, scenarioName };
        matches.push({ ...reference, key: scenarioKey(reference), entryTitle: entry.title, where: entry.path.join(' › ') });
      }
      if (matches.length >= limit) {
        return matches;
      }
    }
  }
  return matches;
}

/** Splits `text` around every case-insensitive occurrence of `search`. */
export function highlight(text: string, search: string): LabelPart[] {
  const needle = search.trim().toLowerCase();
  if (needle === '') {
    return [{ text, match: false }];
  }
  const parts: LabelPart[] = [];
  const haystack = text.toLowerCase();
  let start = 0;
  for (let found = haystack.indexOf(needle); found !== -1; found = haystack.indexOf(needle, start)) {
    if (found > start) {
      parts.push({ text: text.slice(start, found), match: false });
    }
    parts.push({ text: text.slice(found, found + needle.length), match: true });
    start = found + needle.length;
  }
  if (start < text.length) {
    parts.push({ text: text.slice(start), match: false });
  }
  return parts;
}
