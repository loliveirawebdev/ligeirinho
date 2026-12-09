import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { defineScenarios } from '@ligeirinho/previewer';
import { SideSheet } from './side-sheet';

interface SideSheetPreviewModel {
  readonly title: string;
  readonly supportingText: string;
  readonly openLabel: string;
  readonly lines: readonly string[];
}

/** Opens as the scenario loads, as a page does when a row is clicked; the button opens it again. */
@Component({
  selector: 'ui-side-sheet-preview',
  imports: [MatButtonModule, SideSheet],
  template: `
    <div class="p-4 @2xl:p-8">
      <button matButton="outlined" type="button" (click)="open.set(true)">{{ model().openLabel }}</button>
    </div>
    <ui-side-sheet [open]="open()" [title]="model().title" [supportingText]="model().supportingText" closeLabel="Close" (closed)="open.set(false)">
      @for (line of model().lines; track $index) {
        <p class="text-body-medium py-2">{{ line }}</p>
      }
    </ui-side-sheet>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SideSheetPreview {
  readonly model = input.required<SideSheetPreviewModel>();

  protected readonly open = signal(true);
}

const details = (count: number): readonly string[] => Array.from({ length: count }, (_, index) => `Line ${index + 1} of the details of this row.`);

export const sideSheetScenarios = defineScenarios({
  path: ['Catalog'],
  title: 'Side sheet',
  component: SideSheetPreview,
  scenarios: {
    short: { title: 'Insomnia', supportingText: 'Family of products', openLabel: 'Open', lines: details(3) },
    /** More than fits: the content scrolls under the fixed title. */
    long: { title: 'Insomnia', supportingText: 'Family of products', openLabel: 'Open', lines: details(40) },
    /** A title that wraps, beside the close button. */
    longTitle: { title: 'Guide to paying off debts, renegotiating with banks and building an emergency fund', supportingText: '', openLabel: 'Open', lines: details(3) },
  },
});
