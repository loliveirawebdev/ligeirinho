import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, output, TemplateRef, untracked, viewChild, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, type MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

/**
 * A side sheet: a panel that slides in from the end of the screen over the page (full height, up to 440 px wide, the
 * whole width on phones) with a title, a close button and the content, for the details of a row without leaving the
 * list. The page owns whether it is open (`open`); Esc, the scrim and the close button ask to close (`closed`).
 */
@Component({
  selector: 'ui-side-sheet',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './side-sheet.html',
  styleUrl: './side-sheet.css',
  // The panel lives in the overlay, outside this component.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class SideSheet {
  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  /** A line under the title. */
  readonly supportingText = input('');
  /** The close button's name (*Fechar*). */
  readonly closeLabel = input.required<string>();

  readonly closed = output();

  private readonly dialog = inject(MatDialog);
  private readonly sheet = viewChild.required<TemplateRef<unknown>>('sheet');
  private ref: MatDialogRef<unknown> | undefined;

  constructor() {
    effect(() => {
      const open = this.open();
      untracked(() => {
        if (open && this.ref === undefined) {
          this.show();
        } else if (!open && this.ref !== undefined) {
          const ref = this.ref;
          this.ref = undefined;
          ref.close();
        }
      });
    });
    inject(DestroyRef).onDestroy(() => this.ref?.close());
  }

  protected close(): void {
    this.ref?.close();
  }

  private show(): void {
    const ref = this.dialog.open(this.sheet(), {
      position: { right: '0', top: '0' },
      height: '100dvh',
      width: 'min(100vw, 440px)',
      maxWidth: '100vw',
      maxHeight: '100dvh',
      panelClass: 'ui-side-sheet-panel',
      autoFocus: 'dialog',
    });
    this.ref = ref;
    ref.afterClosed().subscribe(() => {
      if (this.ref === ref) {
        this.ref = undefined;
        this.closed.emit();
      }
    });
  }
}
