# @ligeirinho/previewer

A dev-only route, `/__preview`, that renders the app's **real** view components with example view-models
("scenarios"). It is not Storybook: no separate build, no stories format, just the views and their scenarios.

The page works like a browser's device mode: **one scenario at a time** in a frame with rulers, which you resize by
dragging its right edge, bottom edge or corner (arrow keys on a focused edge: ±10 px, ±50 with Shift).

- **Sidebar:** a tree that mirrors the app's navigation, as deep as it goes (app › section › item › screen ›
  subscreen… › scenarios; Angular Aria's tree), in the menu's order, collapsed by default except the path
  to the open scenario; the groups you open are remembered in the browser, with expand all / collapse all. Keys:
  ↑/↓ move, → opens, ← closes, Enter opens the scenario. The filter opens every match, highlights it, Enter
  opens the first one and Escape clears it.
- **⌘K / Ctrl+K:** jump to any scenario by typing parts of its path, screen and name (`task err`).
- **Toolbar:** device presets (phones, tablets, laptop, desktop), width × height, rotate, zoom (fit or a fixed
  scale), dark theme, run steps on or off, replay, open the scenario alone in a tab.
- **Rulers:** px marks and the breakpoints (`sm` 640 … `2xl` 1536); click one to set the width.
- **Panel:** the scenario's play steps (✓ / ✕ with the error) and every output the view emitted, with its value.

Everything (scenario, size, theme, zoom, steps) is in the URL, so a reload or a shared link opens the same view.

## Use

Peer dependencies: `@angular/common`, `core`, `platform-browser`, `router`, plus `@angular/cdk` and
`@angular/aria` (the sidebar's tree).

```ts
// task-list.scenarios.ts, next to task-list.view.ts
import { defineScenarios } from '@ligeirinho/previewer';
import { TaskListView } from './task-list.view';
import type { TaskListViewModel } from './task-list.view-model';

export const taskListScenarios = defineScenarios<TaskListViewModel>({
  path: ['Web', 'Work'],   // where the screen lives in the navigation: app › section (› item › screen…)
  title: 'Task list',      // the screen's name there; entry id: 'task-list'
  component: TaskListView, // must have `readonly model = input.required<TaskListViewModel>()`
  scenarios: { empty: {...}, full: {...}, error: {...} },
});
```

```ts
// preview.routes.ts: loaded only when /__preview opens, so the scenarios stay out of the app's bundle
import { previewRoutes, type PreviewNavigation } from '@ligeirinho/previewer';
import { scenarioRegistry } from './preview.registry';

// The app's navigation, from its real menu: the tree keeps its order at every level.
export const navigation: PreviewNavigation = [{ label: 'Web', children: [{ label: 'Work', children: ['Task list'] }] }];

export default previewRoutes(scenarioRegistry, { navigation });

// app.routes.ts
export const routes: Routes = [
  ...(isDevMode() ? [{ path: '__preview', loadChildren: () => import('./preview.routes') }] : []),
];
```

### The tree mirrors the navigation

`path` has as many steps as the navigation: the screen a menu item opens sits under the item's section, titled
like the item (`['Back office', 'Marketing']` + `'Funnels'`); its detail under it (`['Back office', 'Marketing',
'Funnels']` + `'Funnel'`); the detail's dialog under the detail. A node can be a screen with scenarios and hold
more screens. `navigation` (`string | { label, children }`, any depth) orders every level; what it doesn't list
keeps the registry's order after what it does. `offNavigation(registry, navigation)` lists the entries whose path
leaves the menu while it has that level (empty when the tree mirrors it): keep it empty in a test. Under a menu
item with no `children`, any screens can follow.

`previewRoutes(registry, { layout: 'mobile' })` shows only phones (`MOBILE_PREVIEW_VIEWPORTS`, and the phone widths
plus the 480 px column on the ruler), for a project with `layout.target: mobile`.
`previewRoutes(registry, { viewports, breakpoints, themes })` replaces the device presets
(`[{ label, width, height }]`, defaults in `DEFAULT_PREVIEW_VIEWPORTS`), the ruler's breakpoints
(`[{ label, width }]`, Tailwind's by default) and the themes. `widths: [390, 768]` still works and adds "390 px"
presets.

### Play: states that need an interaction

Some states can't come from the view-model alone: a confirm dialog the view opens itself, a menu that is expanded,
a field with focus. Give the scenario a `play` function; it runs after the first render, in the browser, and the
workbench lists each `step`:

```ts
export const taskListScenarios = defineScenarios<TaskListViewModel, 'empty' | 'full' | 'confirmDelete'>({
  path: ['Web', 'Work'],
  title: 'Task list',
  component: TaskListView,
  scenarios: { empty, full, confirmDelete: full },
  play: {
    confirmDelete: async ({ canvas, step }) => {
      await step('Click “Delete…” on the second task', () => {
        canvas.querySelector<HTMLButtonElement>('[aria-label="Delete: Buy milk…"]')?.click();
      });
    },
  },
});
```

`canvas` is `document.body` (overlays included); `step(label, action)` returns what `action` returns and fails the
play with its label when it throws. Queries from `@testing-library/dom` (`within(canvas).getByRole(...)`) work too
if the project has it. Prefer state in the view-model: use `play` only for what the view keeps to itself. The
"Run steps" toggle (`?play=0` on the render page) shows the scenario as first rendered.

Scenario names are inferred only without a type argument (TypeScript has no partial inference). With
`defineScenarios<TaskListViewModel>(...)`, `scenarios.full` is `TaskListViewModel | undefined` under
`noUncheckedIndexedAccess`. To get it typed exactly, either leave out the type argument (the view-model type comes
from `component`), or pass the names: `defineScenarios<TaskListViewModel, 'empty' | 'full' | 'error'>(...)`.

## Routes

| Path | Shows |
|---|---|
| `/__preview?entry=task-list&scenario=full&w=390&h=844&theme=dark&zoom=fit&play=1` | the workbench (every parameter optional) |
| `/__preview/render/:entryId/:scenarioName?theme=light\|dark&play=0` | one scenario, full page, no previewer chrome; toggles the `dark` class on `<html>`; runs the play unless `play=0`; logs outputs as `[preview] <outputName>` |

The workbench publishes `window.__ligeirinhoPreview = { entries: [{ id, path, title, scenarios }], basePath }`,
which `@ligeirinho/e2e-kit` reads to check every scenario. The render page sets `data-ligeirinho-preview` on
`<html>` once it is done: `rendered` (after the play, if any), `not-found`, or `play-failed` with the message in
`data-ligeirinho-preview-error`. Inside the workbench's frame it also posts the steps and outputs to the workbench.

The render page sits inside your root component, so keep the root to a bare `<router-outlet />` (app chrome in a
layout route) if the scenarios should render without it.

## Registry generator

```sh
ligeirinho-preview-registry --root src --out src/app/preview.registry.ts          # write
ligeirinho-preview-registry --root src --out src/app/preview.registry.ts --check  # exit 1 if stale (gate)
```

It finds every `export const <name> = defineScenarios...` in `*.scenarios.ts` files (skipping `node_modules`,
`dist` and hidden folders) and writes a sorted registry. Exit codes: 0 ok, 1 stale, 2 bad arguments or two
exports with the same name.

The same command lists the entry ids under some folders, comma separated, for an on-demand e2e run to check only the
screens a change reaches (`LIGEIRINHO_PREVIEW_ENTRIES`, see `@ligeirinho/e2e-kit`):

```sh
ligeirinho-preview-registry --entries-in libs/tasks/web --entries-in libs/ui   # app-shell,...,task-list
```

It reads each `defineScenarios` call's `title` and turns it into the id as the library does. Exit 1 when a title
isn't a plain string (the run then checks every screen), 2 on bad arguments.

## Develop

`pnpm build` (ng-packagr, partial compilation, into `dist/`; CLI with tsc into `dist-cli/`), `pnpm test` (type
tests, Vitest for the pure parts and the CLI, then a Playwright smoke test against the demo app in `demo/`).
