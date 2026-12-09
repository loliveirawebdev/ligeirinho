import { ComponentHarness } from '@angular/cdk/testing';

/** Reads and drives a `ui-profile-image` in tests. */
export class ProfileImageHarness extends ComponentHarness {
  static readonly hostSelector = 'ui-profile-image';

  private readonly circle = this.locatorFor('.ui-profile-circle');
  private readonly picture = this.locatorForOptional('.ui-profile-circle img');
  private readonly pencil = this.locatorForOptional('.ui-profile-edit');
  private readonly spinner = this.locatorForOptional('.ui-profile-busy');

  /** The picture's address, or null when the initials show. */
  async getImage(): Promise<string | null> {
    const picture = await this.picture();
    return picture ? picture.getAttribute('src') : null;
  }

  /** The initials shown (empty with a picture). */
  async getInitials(): Promise<string> {
    return (await this.picture()) ? '' : (await this.circle()).text();
  }

  /** What the circle does, read by screen readers: view the picture, or pick one when there is none. */
  async getCircleLabel(): Promise<string | null> {
    return (await this.circle()).getAttribute('aria-label');
  }

  async getEditLabel(): Promise<string | null> {
    const pencil = await this.pencil();
    return pencil ? pencil.getAttribute('aria-label') : null;
  }

  async isBusy(): Promise<boolean> {
    return (await this.spinner()) !== null;
  }

  /** Clicks the circle: the picture opens large, or the file picker with none. */
  async clickCircle(): Promise<void> {
    await (await this.circle()).click();
  }
}
