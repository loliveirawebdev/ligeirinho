import { ElementRef, InjectionToken, type Signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, distinctUntilChanged, filter, map } from 'rxjs';

/** The width an element is given, in px, every time it changes. */
export type ElementWidthSource = (element: Element) => Observable<number>;

/** The element the app renders in (app.ts); the space the whole app has, phone-wide in a mobile-only app. */
const APP_SHELL_SELECTOR = '[data-ligeirinho-shell]';

/** Watches an element's width with a ResizeObserver (its current width first; nothing more where there is none). */
export function observeElementWidth(element: Element): Observable<number> {
  return new Observable<number>((subscriber) => {
    subscriber.next(element.clientWidth);
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width !== undefined) {
        subscriber.next(Math.round(width));
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  });
}

/**
 * Where the catalog reads widths from. Tests give it a fixed width to put a component in a wide or narrow space:
 * `{ provide: ELEMENT_WIDTH, useValue: () => of(1440) }`.
 */
export const ELEMENT_WIDTH = new InjectionToken<ElementWidthSource>('ui.elementWidth', {
  providedIn: 'root',
  factory: () => observeElementWidth,
});

/** `untilMeasured` holds while the element has no width yet (not laid out, or a test DOM without layout). */
function isAtLeast(element: Element, minWidth: number, untilMeasured: boolean): Signal<boolean> {
  return toSignal(
    inject(ELEMENT_WIDTH)(element).pipe(
      filter((width) => width > 0),
      map((width) => width >= minWidth),
      distinctUntilChanged(),
    ),
    { initialValue: untilMeasured },
  );
}

/**
 * Whether the component's own element is at least `minWidth` px wide: the space it has, not the screen's width
 * (rules/responsive.md, container queries). Narrow until measured. Call it in a field initializer.
 */
export function hostIsAtLeast(minWidth: number): Signal<boolean> {
  return isAtLeast(inject<ElementRef<Element>>(ElementRef).nativeElement, minWidth, false);
}

/**
 * Whether the app is at least `minWidth` px wide: for what opens over it (a panel, a sheet), which takes the app's
 * space rather than its field's. A mobile-only app is always phone-wide. Wide until measured (the app is laid out
 * by the time anything opens over it). Call it in a field initializer.
 */
export function appIsAtLeast(minWidth: number): Signal<boolean> {
  const host = inject<ElementRef<Element>>(ElementRef).nativeElement;
  const shell = host.ownerDocument.querySelector(APP_SHELL_SELECTOR) ?? host.ownerDocument.documentElement;
  return isAtLeast(shell, minWidth, true);
}
