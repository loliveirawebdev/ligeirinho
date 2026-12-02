import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PREVIEW_BREAKPOINTS,
  DEFAULT_PREVIEW_VIEWPORTS,
  MOBILE_PREVIEW_BREAKPOINTS,
  MOBILE_PREVIEW_VIEWPORTS,
  toPreviewConfig,
} from '../lib/src/lib/preview-options';

describe('toPreviewConfig', () => {
  it('shows phones, tablets and desktops by default', () => {
    const config = toPreviewConfig([], {});

    expect(config.viewports).toEqual(DEFAULT_PREVIEW_VIEWPORTS);
    expect(config.breakpoints).toEqual(DEFAULT_PREVIEW_BREAKPOINTS);
  });

  it('shows only phones for the mobile layout', () => {
    const config = toPreviewConfig([], { layout: 'mobile' });

    expect(config.viewports).toEqual(MOBILE_PREVIEW_VIEWPORTS);
    expect(config.breakpoints).toEqual(MOBILE_PREVIEW_BREAKPOINTS);
    expect(config.viewports.every((viewport) => Math.min(viewport.width, viewport.height) <= 430)).toBe(true);
  });

  it('keeps presets the project chose over the layout defaults', () => {
    const phone = { label: 'Galaxy Fold', width: 344, height: 882 };
    const config = toPreviewConfig([], { layout: 'mobile', viewports: [phone], widths: [320] });

    expect(config.viewports).toEqual([phone, { label: '320 px', width: 320, height: 900 }]);
  });
});
