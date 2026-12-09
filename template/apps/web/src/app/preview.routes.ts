import { previewRoutes, type PreviewNavigation } from '@ligeirinho/previewer';
import { LAYOUT_TARGET } from './layout-target';
import { scenarioRegistry } from './preview.registry';

/**
 * The previewer's tree mirrors the navigation (rules/mvvm.md): each app, then its menu sections, items and screens,
 * in the menu's order. Build it from the app's real menu as soon as there is one; the catalog's roots go last.
 */
export const previewNavigation: PreviewNavigation = [
  { label: 'Web', children: ['Task list'] },
  'Screen patterns',
  'Catalog',
];

// Loaded only when /__preview opens, so the scenarios and their sample data stay out of the app's bundle. A
// mobile-only app gets only phone presets.
export default previewRoutes(scenarioRegistry, { layout: LAYOUT_TARGET, navigation: previewNavigation });
