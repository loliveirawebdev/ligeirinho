import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { render } from '@testing-library/angular';
import { SideSheet } from './side-sheet';
import { SideSheetHarness } from './side-sheet.harness';

describe('side-sheet', () => {
  it('opens with its title and line while the page says so, and asks to close from its button', async () => {
    const closed = vi.fn<() => void>();
    const { fixture, rerender } = await render(SideSheet, {
      inputs: { open: true, title: 'Insônia', supportingText: 'Família de produtos', closeLabel: 'Fechar' },
      on: { closed },
    });
    const loader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const sheet = await loader.getHarness(SideSheetHarness);
    expect(await sheet.getTitle()).toBe('Insônia');
    expect(await sheet.getSupportingText()).toBe('Família de produtos');
    expect(await sheet.getCloseLabel()).toBe('Fechar');

    await sheet.close();
    // The dialog closes after its exit animation.
    await vi.waitFor(() => {
      expect(closed).toHaveBeenCalledTimes(1);
    });

    await rerender({ partialUpdate: true, inputs: { open: false } });
    await vi.waitFor(async () => {
      expect(await loader.getAllHarnesses(SideSheetHarness)).toHaveLength(0);
    });
  });
});
