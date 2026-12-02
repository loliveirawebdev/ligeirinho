/**
 * Who the screens are for, the same as `layout.target` in `.ligeirinho.yml` (rules/responsive.md):
 * `responsive` for phones, tablets and desktops; `mobile` for phones only, the app locked to a phone-wide column on
 * wider screens. The responsive e2e fails when the two disagree.
 */
export const LAYOUT_TARGET: 'responsive' | 'mobile' = 'responsive';
