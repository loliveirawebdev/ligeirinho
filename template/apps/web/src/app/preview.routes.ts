import { previewRoutes } from '@ligeirinho/previewer';
import { LAYOUT_TARGET } from './layout-target';
import { scenarioRegistry } from './preview.registry';

// Loaded only when /__preview opens, so the scenarios and their sample data stay out of the app's bundle. A
// mobile-only app gets only phone presets.
export default previewRoutes(scenarioRegistry, { layout: LAYOUT_TARGET });
