import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { defineScenarios } from '@ligeirinho/previewer';
import { ProfileImage } from './profile-image';

interface ProfileImagePreviewModel {
  readonly name: string;
  readonly image?: string;
  readonly busy: boolean;
}

/** A logo drawn in place, so the preview needs nothing from the network. */
const LOGO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#1f3b63"/><circle cx="100" cy="100" r="58" fill="none" stroke="#f2c14e" stroke-width="14"/><text x="100" y="116" font-family="sans-serif" font-size="46" font-weight="700" fill="#f2c14e" text-anchor="middle">PL</text></svg>',
  );

@Component({
  selector: 'ui-profile-image-preview',
  imports: [ProfileImage],
  template: `
    <div class="flex items-center gap-4 p-4 @2xl:p-8">
      <ui-profile-image
        [name]="model().name"
        [image]="model().image"
        [busy]="model().busy"
        viewLabel="Ver logo"
        editLabel="Trocar logo"
        closeLabel="Fechar"
      />
      <span class="text-headline-small">{{ model().name }}</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ProfileImagePreview {
  readonly model = input.required<ProfileImagePreviewModel>();
}

export const profileImageScenarios = defineScenarios({
  path: ['Catalog'],
  title: 'Profile image',
  component: ProfileImagePreview,
  scenarios: {
    withImage: { name: 'Plidio', image: LOGO, busy: false },
    noImage: { name: 'Plidio Store', busy: false },
    uploading: { name: 'Plidio', image: LOGO, busy: true },
  },
});
