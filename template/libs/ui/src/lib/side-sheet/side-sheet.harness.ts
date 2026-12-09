import { ComponentHarness } from '@angular/cdk/testing';

/**
 * Reads and closes an open `ui-side-sheet` in tests. The sheet lives in the overlay: load it from the document's root
 * (`TestbedHarnessEnvironment.documentRootLoader(fixture)`).
 */
export class SideSheetHarness extends ComponentHarness {
  static readonly hostSelector = '.ui-side-sheet-panel';

  private readonly heading = this.locatorFor('h2');
  private readonly supporting = this.locatorForOptional('h2 + p');
  private readonly closeButton = this.locatorFor('button[aria-label]');

  async getTitle(): Promise<string> {
    return (await this.heading()).text();
  }

  /** The line under the title, or null with none. */
  async getSupportingText(): Promise<string | null> {
    const supporting = await this.supporting();
    return supporting ? supporting.text() : null;
  }

  async getCloseLabel(): Promise<string | null> {
    return (await this.closeButton()).getAttribute('aria-label');
  }

  async close(): Promise<void> {
    await (await this.closeButton()).click();
  }
}
