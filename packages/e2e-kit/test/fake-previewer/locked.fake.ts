import { responsiveChecks } from '../../src/index.js';
import { containerQueryInColumnPage, phoneColumnPage, stretchedShellPage, viewportQueryInColumnPage } from '../fixtures/pages.js';
import { fakePreviewerTest } from './fake-previewer.js';

responsiveChecks({
  previewPath: '/__preview',
  groups: 1,
  widths: [390],
  locked: { widths: [1280], maxWidth: 480 },
  themes: ['light'],
  test: fakePreviewerTest({
    column: {
      locked: phoneColumnPage,
      stretched: stretchedShellPage,
      containerQuery: containerQueryInColumnPage,
      viewportQuery: viewportQueryInColumnPage,
    },
  }),
});
