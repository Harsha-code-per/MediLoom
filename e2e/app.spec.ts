import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('MediLoom live shell', () => {
  test('renders cleanly without CSP errors, overflow, or WCAG 2.2 AA violations', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('status')).toContainText('Supply intelligence engine ready');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    await page.getByRole('button', { name: 'हिन्दी में देखें' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');

    expect(errors).toEqual([]);
  });

  test('refuses cross-origin API requests with 403', async ({ request }) => {
    const res = await request.get('/api/health', {
      headers: { Origin: 'https://untrusted.example' },
    });
    expect(res.status()).toBe(403);
  });
});
