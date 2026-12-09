import { ChangeDetectionStrategy, Component, computed, inject, input, output, TemplateRef, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { initialsOf } from '../avatar/avatar';
import { Dialog } from '../dialog/dialog';

/**
 * The picture of a record (a brand's logo, a profile photo) as a big circle, as on a social profile: a click opens it
 * large in a dialog; a pencil on hover (always shown on touch screens) picks another file. With no picture, the
 * initials show and a click picks one. The page uploads the file (`fileChosen`) and passes `busy` meanwhile.
 */
@Component({
  selector: 'ui-profile-image',
  imports: [Dialog, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  templateUrl: './profile-image.html',
  styleUrl: './profile-image.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ui-profile-image relative inline-block shrink-0', '[style.--ui-profile-size]': 'size() + "px"' },
})
export class ProfileImage {
  /** Whose picture it is: the initials come from it, and it names the picture for screen readers. */
  readonly name = input.required<string>();
  readonly image = input<string>();
  /** The circle's side in px. */
  readonly size = input(96);
  /** The button that opens the picture large (*Ver logo*), and the dialog's title. */
  readonly viewLabel = input.required<string>();
  /** The pencil's name (*Trocar logo*), also read on the empty circle. */
  readonly editLabel = input.required<string>();
  /** The dialog's close button (*Fechar*). */
  readonly closeLabel = input.required<string>();
  /** The file types the picker offers (`.png,.jpg`). */
  readonly accept = input('image/*');
  /** A file is being uploaded: a spinner over the circle and no new pick. */
  readonly busy = input(false);

  readonly fileChosen = output<File>();

  protected readonly initials = computed(() => initialsOf(this.name()));

  private readonly dialog = inject(MatDialog);
  private readonly large = viewChild.required<TemplateRef<unknown>>('large');

  protected open(): void {
    this.dialog.open(this.large(), { maxWidth: 'min(92vw, 720px)', autoFocus: 'dialog' });
  }

  protected pick(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      const file = event.target.files?.[0];
      if (file) {
        this.fileChosen.emit(file);
      }
      // The same file can be picked again after a failed upload.
      event.target.value = '';
    }
  }
}
