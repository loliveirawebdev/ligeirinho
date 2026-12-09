import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { render, screen } from '@testing-library/angular';
import { ProfileImage } from './profile-image';
import { ProfileImageHarness } from './profile-image.harness';

const labels = { viewLabel: 'Ver logo', editLabel: 'Trocar logo', closeLabel: 'Fechar' };

describe('profile-image', () => {
  it('shows the initials with no picture, and the circle picks one', async () => {
    const { fixture } = await render(ProfileImage, { inputs: { name: 'Plidio Store', ...labels } });
    const profile = await TestbedHarnessEnvironment.harnessForFixture(fixture, ProfileImageHarness);
    expect(await profile.getInitials()).toBe('PS');
    expect(await profile.getImage()).toBeNull();
    expect(await profile.getCircleLabel()).toBe('Trocar logo');
  });

  it('opens the picture large in a dialog, titled by its view label', async () => {
    const { fixture } = await render(ProfileImage, { inputs: { name: 'Plidio', image: 'https://cdn.example/logo.png', ...labels } });
    const profile = await TestbedHarnessEnvironment.harnessForFixture(fixture, ProfileImageHarness);
    expect(await profile.getImage()).toBe('https://cdn.example/logo.png');
    expect(await profile.getCircleLabel()).toBe('Ver logo');
    await profile.clickCircle();
    expect(await screen.findByRole('heading', { name: 'Ver logo' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Plidio' })).toBeTruthy();
  });

  it('reports the file picked with the pencil, and shows a spinner instead of it while busy', async () => {
    const fileChosen = vi.fn<(file: File) => void>();
    const { fixture, rerender } = await render(ProfileImage, { inputs: { name: 'Plidio', ...labels }, on: { fileChosen } });
    const profile = await TestbedHarnessEnvironment.harnessForFixture(fixture, ProfileImageHarness);
    expect(await profile.getEditLabel()).toBe('Trocar logo');

    const picker = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(picker).not.toBeNull();
    if (picker === null) {
      return;
    }
    const file = new File(['logo'], 'logo.png', { type: 'image/png' });
    Object.defineProperty(picker, 'files', { value: [file] });
    picker.dispatchEvent(new Event('change'));
    expect(fileChosen).toHaveBeenCalledWith(file);

    await rerender({ partialUpdate: true, inputs: { busy: true } });
    expect(await profile.isBusy()).toBe(true);
    expect(await profile.getEditLabel()).toBeNull();
  });
});
