import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LAYOUT_TARGET } from './layout-target';

/** The shell every screen renders in; a mobile-only app keeps it a phone-wide column (styles.css). */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  host: { 'data-ligeirinho-shell': '', '[attr.data-layout]': 'layout' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly layout = LAYOUT_TARGET;
}
