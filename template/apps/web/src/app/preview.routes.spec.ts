import { offNavigation } from '@ligeirinho/previewer';
import { previewNavigation } from './preview.routes';
import { scenarioRegistry } from './preview.registry';

describe('the previewer', () => {
  it('mirrors the navigation: every screen sits where the menu has it', () => {
    expect(offNavigation(scenarioRegistry, previewNavigation)).toEqual([]);
  });
});
