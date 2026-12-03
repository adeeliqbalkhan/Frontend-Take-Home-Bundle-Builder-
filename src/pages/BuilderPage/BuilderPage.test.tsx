import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import catalogJson from '@/data/catalog.json';
import { ToastProvider } from '@/components/ui';
import { ConfiguratorProvider } from '@/features/configurator';
import { createCatalogIndex } from '@/lib/catalog';
import { BuilderPage } from '@/pages/BuilderPage/BuilderPage';
import type { Catalog } from '@/types/catalog';

const index = createCatalogIndex(catalogJson as Catalog);

const renderApp = () =>
  render(
    <ToastProvider>
      <ConfiguratorProvider index={index}>
        <BuilderPage />
      </ConfiguratorProvider>
    </ToastProvider>,
  );

const summary = () => within(screen.getByRole('complementary'));
const card = (title: string) => screen.getByRole('article', { name: title });

describe('BuilderPage', () => {
  it('opens step 1 on load with "2 selected"', () => {
    renderApp();
    const header = screen.getByRole('button', { name: /choose your cameras/i });
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(header).toHaveTextContent('2 selected');
    expect(screen.getByRole('button', { name: /^choose your plan/i })).toHaveAttribute('aria-expanded', 'false');
  });

  it('binds the card stepper to the active variant and keeps other variants in the summary', async () => {
    const user = userEvent.setup();
    renderApp();
    const cam = within(card('Wyze Cam v4'));

    await user.click(cam.getByRole('button', { name: 'Increase quantity of Wyze Cam v4, White' }));
    expect(cam.getByRole('group', { name: /quantity/i })).toHaveTextContent('2');

    await user.click(cam.getByRole('radio', { name: 'Black' }));
    expect(cam.getByRole('group', { name: /quantity/i })).toHaveTextContent('0');

    // White ×2 is still in the review panel.
    expect(
      summary().getByRole('group', { name: 'Quantity for Wyze Cam v4, White' }),
    ).toHaveTextContent('2');
  });

  it('keeps the card and review steppers in sync', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(
      summary().getByRole('button', { name: 'Decrease quantity of Wyze Cam Pan v3, White' }),
    );
    expect(within(card('Wyze Cam Pan v3')).getByRole('group', { name: /quantity/i })).toHaveTextContent('1');
  });

  it('advances to the next step', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }));
    expect(screen.getByRole('button', { name: /^choose your plan/i })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^choose your cameras/i })).toHaveAttribute('aria-expanded', 'false');
  });

  it('saves the system and restores it on the next visit', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();
    await user.click(within(card('Wyze Duo Cam Doorbell')).getByRole('button', { name: /increase/i }));
    await user.click(screen.getByRole('button', { name: 'Save my system for later' }));
    unmount();

    renderApp();
    expect(
      within(card('Wyze Duo Cam Doorbell')).getByRole('group', { name: /quantity/i }),
    ).toHaveTextContent('1');
    expect(summary().getByText('Wyze Duo Cam Doorbell')).toBeInTheDocument();
  });
});
