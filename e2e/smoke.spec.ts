import { expect, test } from '@playwright/test';

test.describe('Media AI Studio smoke checks', () => {
  test('renders homepage, switches theme & locale, and checks /status', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const html = page.locator('html');
    await expect(html).not.toHaveClass(/dark/);

    await page.getByRole('button', { name: /Chuyển giao diện|Toggle light\/dark theme/i }).click();
    await expect(html).toHaveClass(/dark/);

    await page.getByRole('button', { name: 'Switch to English' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: /Your AI-powered media team/i })
    ).toBeVisible();

    await page.goto('/status');
    await expect(page.getByText('Backend Connectivity Status')).toBeVisible();
  });
});
