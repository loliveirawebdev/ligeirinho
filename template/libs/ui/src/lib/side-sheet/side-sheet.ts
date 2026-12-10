import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, output, TemplateRef, untracked, viewChild, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, type MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

/**
 * A side sheet: a panel that slides in from the end of the screen over the page (full height, up to 440 px wide, the
 * whole width on phones) with a title, a close button and the content, for the details of a row without leaving the
 * list. The page owns whether it is open (`open`); Esc, the scrim and the close button ask to close (`closed`).
 * `position="start"` brings it from the start instead, and `scrim` false leaves the rest of the page in sight and
 * undimmed: an editor whose live preview stays beside the sheet.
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
  /** Which edge it comes from. */
  readonly position = input<'end' | 'start'>('end');
  /** Dim the page behind it; without, the page stays in sight (a live preview beside the sheet). */
  readonly scrim = input(true);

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
    const start = this.position() === 'start';
    const ref = this.dialog.open(this.sheet(), {
      position: start ? { left: '0', top: '0' } : { right: '0', top: '0' },
      hasBackdrop: this.scrim(),
      height: '100dvh',
      width: 'min(100vw, 440px)',
      maxWidth: '100vw',
      maxHeight: '100dvh',
      panelClass: start ? ['ui-side-sheet-panel', 'ui-side-sheet-start'] : 'ui-side-sheet-panel',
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
