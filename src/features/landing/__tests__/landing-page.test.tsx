import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/test-utils';
import { LandingPage } from '../components/landing-page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe('LandingPage', () => {
  it('renders hero heading and handles interactive homepage sections', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LandingPage />, { locale: 'en' });

    // Hero heading
    expect(
      screen.getByRole('heading', { level: 1, name: /Your AI-powered media team, in order/i })
    ).toBeInTheDocument();

    // Stories switcher: click Hoang Nam
    await user.click(screen.getByRole('tab', { name: /Hoang Nam/i }));
    expect(screen.getByText(/square Shopee banners/i)).toBeInTheDocument();

    // 5-Job picker: click job 02
    await user.click(screen.getByRole('tab', { name: /02.*Vietnamese Image/i }));
    expect(screen.getByText(/Studio Batch · 120 credits est\./i)).toBeInTheDocument();

    // Studio preview tabs: switch to Campaigns
    await user.click(screen.getByRole('tab', { name: 'Campaigns' }));
    expect(screen.getByText('Active campaign pipeline')).toBeInTheDocument();

    // Setup stepper: toggle second proposal from Apply -> Applied (updates 1 of 3 -> 2 of 3)
    expect(screen.getByText('1 of 3 applied')).toBeInTheDocument();
    const applyButtons = screen.getAllByRole('button', { name: 'Apply' });
    await user.click(applyButtons[0]);
    expect(screen.getByText('2 of 3 applied')).toBeInTheDocument();

    // Pricing toggle: yearly (408,000đ) -> monthly (490,000đ)
    expect(screen.getByText('408,000đ')).toBeInTheDocument();
    await user.click(screen.getByRole('switch', { name: 'Pay yearly' }));
    expect(screen.getByText('490,000đ')).toBeInTheDocument();

    // FAQ accordion: click item 02
    await user.click(screen.getByRole('button', { name: /02.*Vietnamese text on images/i }));
    expect(screen.getByText(/NFC-normalized Vietnamese typography/i)).toBeInTheDocument();
  });
});
