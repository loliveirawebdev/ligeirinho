import { provideRouter } from '@angular/router';
import { render } from '@testing-library/angular';
import { App } from './app';
import { LAYOUT_TARGET } from './layout-target';

describe('App', () => {
  it('renders the router outlet', async () => {
    const { container } = await render(App, { providers: [provideRouter([])] });
    expect(container.querySelector('router-outlet')).not.toBeNull();
  });

  it('marks itself as the shell, with the layout target', async () => {
    const { container } = await render(App, { providers: [provideRouter([])] });
    expect(container.hasAttribute('data-ligeirinho-shell')).toBe(true);
    expect(container.getAttribute('data-layout')).toBe(LAYOUT_TARGET);
  });
});
