import { InjectionToken } from '@angular/core';
import type { ScenarioRegistry } from './scenario-entry';
import { orderByNavigation } from './preview-workbench.state';

export type PreviewTheme = 'light' | 'dark';

/** A device preset of the workbench: a named viewport size. */
export interface PreviewViewport {
  readonly label: string;
  readonly width: number;
  readonly height: number;
}

/** A width marked on the workbench's ruler (the app's CSS breakpoints); clicking it sets the frame width. */
export interface PreviewBreakpoint {
  readonly label: string;
  readonly width: number;
}

/**
 * The app's navigation, in its order and as deep as it goes: the apps, each one's menu sections, their items, the
 * screens under them. A label is one step of the scenarios' `path` (or a screen's title); an item is a label, or a
 * label with what sits under it. Build it from the app's real menu, so the previewer can't drift from it.
 */
export type PreviewNavigation = readonly PreviewNavigationItem[];
export type PreviewNavigationItem = string | { readonly label: string; readonly children?: PreviewNavigation };

/** `responsive`: phones, tablets and desktops. `mobile`: phones only (`layout.target: mobile` in `.ligeirinho.yml`). */
export type PreviewLayout = 'responsive' | 'mobile';

export interface PreviewOptions {
  /**
   * Orders the scenario tree like the app's navigation, at every level. What it doesn't list keeps the registry's
   * order, after what it does. Default: the registry's order.
   */
  readonly navigation?: PreviewNavigation;
  /** Picks the default presets and ruler: `mobile` shows only phones. Default: responsive. */
  readonly layout?: PreviewLayout;
  /**
   * Device presets of the workbench. Default: phones, tablets and desktops (`DEFAULT_PREVIEW_VIEWPORTS`), or only
   * phones for the `mobile` layout (`MOBILE_PREVIEW_VIEWPORTS`).
   */
  readonly viewports?: readonly PreviewViewport[];
  /** Breakpoints marked on the ruler. Default: Tailwind's sm, md, lg, xl, 2xl; the phone widths for `mobile`. */
  readonly breakpoints?: readonly PreviewBreakpoint[];
  /** Themes the workbench can switch between. Default: light, dark. */
  readonly themes?: readonly PreviewTheme[];
  /** Extra width presets (`<width> px`), at the workbench's default height. Kept for older configs. */
  readonly widths?: readonly number[];
}

export interface PreviewConfig {
  readonly registry: ScenarioRegistry;
  readonly viewports: readonly PreviewViewport[];
  readonly breakpoints: readonly PreviewBreakpoint[];
  readonly themes: readonly PreviewTheme[];
}

export const DEFAULT_PREVIEW_VIEWPORTS: readonly PreviewViewport[] = [
  { label: 'iPhone SE', width: 375, height: 667 },
  { label: 'iPhone 15', width: 390, height: 844 },
  { label: 'Pixel 8', width: 412, height: 915 },
  { label: 'iPad mini', width: 768, height: 1024 },
  { label: 'iPad landscape', width: 1024, height: 768 },
  { label: 'Laptop', width: 1280, height: 800 },
  { label: 'Desktop', width: 1920, height: 1080 },
];

export const DEFAULT_PREVIEW_BREAKPOINTS: readonly PreviewBreakpoint[] = [
  { label: 'sm', width: 640 },
  { label: 'md', width: 768 },
  { label: 'lg', width: 1024 },
  { label: 'xl', width: 1280 },
  { label: '2xl', width: 1536 },
];

/** Phones only, portrait first, then one landscape: what a mobile-only app is built for. */
export const MOBILE_PREVIEW_VIEWPORTS: readonly PreviewViewport[] = [
  { label: 'Small Android', width: 360, height: 780 },
  { label: 'iPhone SE', width: 375, height: 667 },
  { label: 'iPhone 15', width: 390, height: 844 },
  { label: 'Pixel 8', width: 412, height: 915 },
  { label: 'iPhone 15 Pro Max', width: 430, height: 932 },
  { label: 'iPhone 15 landscape', width: 844, height: 390 },
];

/** The phone widths the gate checks a mobile-only app at, and the column it is locked to on wider screens. */
export const MOBILE_PREVIEW_BREAKPOINTS: readonly PreviewBreakpoint[] = [
  { label: '360', width: 360 },
  { label: '390', width: 390 },
  { label: '430', width: 430 },
  { label: 'column', width: 480 },
];

export const DEFAULT_PREVIEW_THEMES: readonly PreviewTheme[] = ['light', 'dark'];

/** Height given to the `widths` presets. */
export const WIDTH_PRESET_HEIGHT = 900;

export const PREVIEW_CONFIG = new InjectionToken<PreviewConfig>('ligeirinho.previewConfig');

export function toPreviewTheme(themeParameter: string | null): PreviewTheme {
  return themeParameter === 'dark' ? 'dark' : 'light';
}

export function toPreviewConfig(registry: ScenarioRegistry, options: PreviewOptions): PreviewConfig {
  const widthPresets = (options.widths ?? []).map((width) => ({
    label: `${width} px`,
    width,
    height: WIDTH_PRESET_HEIGHT,
  }));
  const mobile = options.layout === 'mobile';
  return {
    registry: orderByNavigation(registry, options.navigation ?? []),
    viewports: [...(options.viewports ?? (mobile ? MOBILE_PREVIEW_VIEWPORTS : DEFAULT_PREVIEW_VIEWPORTS)), ...widthPresets],
    breakpoints: options.breakpoints ?? (mobile ? MOBILE_PREVIEW_BREAKPOINTS : DEFAULT_PREVIEW_BREAKPOINTS),
    themes: options.themes ?? DEFAULT_PREVIEW_THEMES,
  };
}
