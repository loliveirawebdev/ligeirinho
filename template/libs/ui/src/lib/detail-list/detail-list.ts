import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface DetailItem {
  readonly label: string;
  readonly value: string;
  /**
   * Where the value lives outside the app (the buyer's WhatsApp chat, the charge on the payment provider): an
   * `open_in_new` icon right after the value, opening in a new tab. `label` names it for screen readers and the
   * tooltip (*Abrir no Asaas*).
   */
  readonly link?: { readonly href: string; readonly label: string };
  /** A copy icon right after the value; `copyRequested` says which item. `label` names it (*Copiar ID*). */
  readonly copy?: { readonly label: string };
}

/**
 * The facts of one record, label beside value on wide screens and above it on phones. A label is the same word the
 * form that collected the value used (one copy key for both, rules/copy.md). A value can carry its own small
 * actions as icons beside it (open outside, copy) instead of loose buttons under the list.
 */
@Component({
  selector: 'ui-detail-list',
  imports: [MatIconButton, MatIconModule, MatTooltipModule],
  templateUrl: './detail-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class DetailList {
  readonly items = input.required<readonly DetailItem[]>();
  /** Keep each label and value on one line, cut with an ellipsis; by default they wrap as far as they need. */
  readonly truncate = input(false);

  /** The item whose copy icon was pressed; the page copies its value and says so. */
  readonly copyRequested = output<DetailItem>();
}
