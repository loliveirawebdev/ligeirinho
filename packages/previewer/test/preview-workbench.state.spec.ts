import { describe, expect, it } from 'vitest';
import {
  buildScenarioTree,
  clampSize,
  groupKeys,
  highlight,
  pathKeys,
  searchScenarios,
  filterEntries,
  matchingViewport,
  nodeKey,
  offNavigation,
  orderByNavigation,
  readWorkbenchState,
  resolveScale,
  resolveSelection,
  rulerTicks,
  toQueryParameters,
  type TreeNode,
} from '../lib/src/lib/preview-workbench.state';
import type { PreviewNavigation } from '../lib/src/lib/preview-options';
import type { PreviewEntrySummary } from '../lib/src/lib/scenario-registry';

const entries: readonly PreviewEntrySummary[] = [
  { id: 'profile-card', path: ['Account'], title: 'Profile card', scenarios: ['complete', 'minimal'] },
  { id: 'task-list', path: ['Tasks'], title: 'Task list', scenarios: ['empty', 'full', 'error'] },
];

/** An app's navigation, any depth: app › menu section › menu item (a list) › its detail › a dialog of the detail. */
const nested: readonly PreviewEntrySummary[] = [
  { id: 'funnels', path: ['Back office', 'Marketing'], title: 'Funnels', scenarios: ['full'] },
  { id: 'funnel', path: ['Back office', 'Marketing', 'Funnels'], title: 'Funnel', scenarios: ['draft'] },
  { id: 'edit-funnel', path: ['Back office', 'Marketing', 'Funnels', 'Funnel'], title: 'Edit funnel', scenarios: ['open'] },
  { id: 'orders', path: ['Back office', 'Sales'], title: 'Orders', scenarios: ['full', 'empty'] },
];

const phone = { label: 'Phone', width: 390, height: 844 };

function query(parameters: Record<string, string>): { get(name: string): string | null } {
  const search = new URLSearchParams(parameters);
  return { get: (name) => search.get(name) };
}

describe('readWorkbenchState', () => {
  it('falls back to the default viewport, light theme, fit zoom and play on', () => {
    expect(readWorkbenchState(query({}), phone)).toEqual({
      entryId: null,
      scenarioName: null,
      width: 390,
      height: 844,
      theme: 'light',
      zoom: 'fit',
      play: true,
    });
  });

  it('reads every parameter and round-trips through toQueryParameters', () => {
    const state = readWorkbenchState(
      query({ entry: 'task-list', scenario: 'full', w: '768', h: '1024', theme: 'dark', zoom: '0.5', play: '0' }),
      phone,
    );

    expect(state).toEqual({
      entryId: 'task-list',
      scenarioName: 'full',
      width: 768,
      height: 1024,
      theme: 'dark',
      zoom: 0.5,
      play: false,
    });
    expect(readWorkbenchState(query(toQueryParameters(state)), phone)).toEqual(state);
  });

  it('ignores invalid sizes and zoom levels', () => {
    const state = readWorkbenchState(query({ w: 'wide', h: '99999', zoom: '0.33' }), phone);

    expect(state.width).toBe(390);
    expect(state.height).toBe(3840);
    expect(state.zoom).toBe('fit');
  });
});

describe('clampSize', () => {
  it('keeps the frame between 240 and 3840 px, rounded', () => {
    expect(clampSize(100)).toBe(240);
    expect(clampSize(500.6)).toBe(501);
    expect(clampSize(5000)).toBe(3840);
    expect(clampSize(Number.NaN)).toBe(240);
  });
});

describe('resolveScale', () => {
  it('uses a fixed zoom as is', () => {
    expect(resolveScale(1.5, { width: 390, height: 844 }, { width: 100, height: 100 })).toBe(1.5);
  });

  it('fits the frame into the available space without enlarging it', () => {
    expect(resolveScale('fit', { width: 400, height: 800 }, { width: 1000, height: 400 })).toBe(0.5);
    expect(resolveScale('fit', { width: 400, height: 400 }, { width: 1000, height: 1000 })).toBe(1);
  });

  it('draws at full size before the canvas is measured', () => {
    expect(resolveScale('fit', { width: 400, height: 800 }, { width: 0, height: 0 })).toBe(1);
  });
});

describe('rulerTicks', () => {
  it('marks every 50 px at full scale and labels every other one', () => {
    const ticks = rulerTicks(200, 1);

    expect(ticks.map((tick) => tick.value)).toEqual([0, 50, 100, 150, 200]);
    expect(ticks.filter((tick) => tick.labeled).map((tick) => tick.value)).toEqual([0, 100, 200]);
  });

  it('spaces the marks out when zoomed out and places them on screen', () => {
    const ticks = rulerTicks(400, 0.25);

    expect(ticks.map((tick) => tick.value)).toEqual([0, 200, 400]);
    expect(ticks.map((tick) => tick.offset)).toEqual([0, 50, 100]);
  });
});

describe('filterEntries', () => {
  it('keeps everything for an empty search', () => {
    expect(filterEntries(entries, '  ')).toEqual(entries);
  });

  it('keeps a whole entry when its title or any step of its path matches', () => {
    expect(filterEntries(entries, 'account').map((entry) => entry.id)).toEqual(['profile-card']);
    expect(filterEntries(entries, 'TASK')[0]?.scenarios).toEqual(['empty', 'full', 'error']);
    expect(filterEntries(nested, 'marketing').map((entry) => entry.id)).toEqual(['funnels', 'funnel', 'edit-funnel']);
  });

  it('keeps only the matching scenarios otherwise', () => {
    expect(filterEntries(entries, 'err')).toEqual([{ ...entries[1], scenarios: ['error'] }]);
  });
});

describe('resolveSelection', () => {
  it('returns the selected scenario when it exists', () => {
    expect(resolveSelection(entries, 'task-list', 'error')).toEqual({ entryId: 'task-list', scenarioName: 'error' });
  });

  it('falls back to the first scenario', () => {
    const first = { entryId: 'profile-card', scenarioName: 'complete' };
    expect(resolveSelection(entries, 'task-list', 'loading')).toEqual(first);
    expect(resolveSelection(entries, null, null)).toEqual(first);
    expect(resolveSelection([], null, null)).toBeNull();
  });
});

describe('matchingViewport', () => {
  it('finds the preset for a size, rotated too', () => {
    expect(matchingViewport([phone], 390, 844)).toBe(phone);
    expect(matchingViewport([phone], 844, 390)).toBe(phone);
    expect(matchingViewport([phone], 400, 844)).toBeUndefined();
  });
});

describe('highlight', () => {
  it('marks every case-insensitive match', () => {
    expect(highlight('Error, then error', 'err')).toEqual([
      { text: 'Err', match: true },
      { text: 'or, then ', match: false },
      { text: 'err', match: true },
      { text: 'or', match: false },
    ]);
  });

  it('returns the whole text for an empty search', () => {
    expect(highlight('full', ' ')).toEqual([{ text: 'full', match: false }]);
  });
});

describe('buildScenarioTree', () => {
  it('nests the entries by their path, as deep as it goes, a screen holding its scenarios and then its subscreens', () => {
    const tree = buildScenarioTree(nested, '', () => false);
    const outline = (nodes: readonly TreeNode[], depth = 0): string[] =>
      nodes.flatMap((node) => [
        `${'  '.repeat(depth)}${node.name}${node.entry ? ` [${node.entry.scenarios.map((s) => s.scenarioName).join(', ')}]` : ''}`,
        ...outline(node.children, depth + 1),
      ]);

    expect(outline(tree)).toEqual([
      'Back office',
      '  Marketing',
      '    Funnels [full]',
      '      Funnel [draft]',
      '        Edit funnel [open]',
      '  Sales',
      '    Orders [full, empty]',
    ]);
  });

  it('keeps only the matching entries, with keys, labels and play marks', () => {
    const tree = buildScenarioTree(entries, 'err', (reference) => reference.scenarioName === 'error');

    expect(tree.map((node) => node.key)).toEqual([nodeKey(['Tasks'])]);
    const taskList = tree[0]?.children[0];
    expect(taskList?.key).toBe(nodeKey(['Tasks', 'Task list']));
    expect(taskList?.entry?.id).toBe('task-list');
    expect(taskList?.entry?.scenarios).toEqual([
      {
        key: 'scenario:task-list:error',
        entryId: 'task-list',
        scenarioName: 'error',
        label: [
          { text: 'err', match: true },
          { text: 'or', match: false },
        ],
        hasPlay: true,
      },
    ]);
  });

  it('counts what a node holds: its scenarios and its subscreens', () => {
    const funnels = buildScenarioTree(nested, '', () => false)[0]?.children[0]?.children[0];
    expect(funnels?.count).toBe(2);
  });
});

describe('orderByNavigation', () => {
  it('puts every level in the order of the app navigation, what it does not list after, in registry order', () => {
    const navigation: PreviewNavigation = [
      { label: 'Back office', children: ['Sales', { label: 'Marketing', children: ['Funnels'] }] },
    ];
    const ordered = orderByNavigation([...entries, ...nested], navigation).map((entry) => entry.id);

    expect(ordered).toEqual(['orders', 'funnels', 'funnel', 'edit-funnel', 'profile-card', 'task-list']);
  });

  it('keeps registry order without a navigation', () => {
    expect(orderByNavigation(nested, []).map((entry) => entry.id)).toEqual(['funnels', 'funnel', 'edit-funnel', 'orders']);
  });
});

describe('offNavigation', () => {
  const navigation: PreviewNavigation = [
    { label: 'Back office', children: [{ label: 'Marketing', children: ['Funnels'] }, { label: 'Sales', children: ['Orders'] }] },
  ];

  it('accepts paths that follow the navigation while it goes, and anything under a menu item (details, dialogs)', () => {
    expect(offNavigation(nested, navigation)).toEqual([]);
  });

  it('lists the entries whose path leaves the navigation, with the first step it does not know', () => {
    const astray = [
      ...nested,
      { id: 'refunds', path: ['Back office', 'Salse'], title: 'Refunds', scenarios: ['full'] },
      { id: 'sign-in', path: ['Members'], title: 'Sign in', scenarios: ['empty'] },
      { id: 'reports', path: ['Back office', 'Marketing'], title: 'Reports', scenarios: ['full'] },
    ];
    expect(offNavigation(astray, navigation)).toEqual([
      { id: 'refunds', path: ['Back office', 'Salse'], unknownStep: 'Salse' },
      { id: 'sign-in', path: ['Members'], unknownStep: 'Members' },
      { id: 'reports', path: ['Back office', 'Marketing'], unknownStep: 'Reports' },
    ]);
  });
});

describe('pathKeys and groupKeys', () => {
  it('lists the nodes around a scenario, its screen included', () => {
    expect(pathKeys(nested, { entryId: 'edit-funnel', scenarioName: 'open' })).toEqual([
      nodeKey(['Back office']),
      nodeKey(['Back office', 'Marketing']),
      nodeKey(['Back office', 'Marketing', 'Funnels']),
      nodeKey(['Back office', 'Marketing', 'Funnels', 'Funnel']),
      nodeKey(['Back office', 'Marketing', 'Funnels', 'Funnel', 'Edit funnel']),
    ]);
    expect(pathKeys(entries, null)).toEqual([]);
  });

  it('lists every node', () => {
    expect(groupKeys(entries)).toEqual([
      nodeKey(['Account']),
      nodeKey(['Account', 'Profile card']),
      nodeKey(['Tasks']),
      nodeKey(['Tasks', 'Task list']),
    ]);
  });
});

describe('searchScenarios', () => {
  it('matches every word anywhere in the path, title and scenario name', () => {
    expect(searchScenarios(entries, 'task ERR', 10).map((match) => match.key)).toEqual(['scenario:task-list:error']);
    expect(searchScenarios(entries, 'account', 10).map((match) => match.scenarioName)).toEqual(['complete', 'minimal']);
    expect(searchScenarios(nested, 'marketing edit', 10).map((match) => match.where)).toEqual([
      'Back office › Marketing › Funnels › Funnel',
    ]);
  });

  it('lists the first ones for an empty query, up to the limit', () => {
    expect(searchScenarios(entries, '', 3).map((match) => match.scenarioName)).toEqual(['complete', 'minimal', 'empty']);
  });
});
