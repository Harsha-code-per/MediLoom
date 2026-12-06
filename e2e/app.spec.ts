import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('MediLoom live clinical workbench', () => {
  test('renders full workbench, switches context, runs ward triage, and passes WCAG 2.2 AA', async ({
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
    await expect(page.getByRole('heading', { name: 'Decision Intelligence Brief' })).toBeVisible();

    const overflowBefore = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflowBefore).toBe(false);

    // Keyboard & context flow: switch scenario to Outbreak Surge and test Ward Alert validation
    await page.getByRole('radio', { name: 'Outbreak Surge (+40%)' }).click();
    await page.getByRole('button', { name: 'Apply Alert Context' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    await page.getByRole('button', { name: 'Try dengue flood alert' }).click();
    await page.getByRole('button', { name: 'Apply Alert Context' }).click();
    await expect(page.getByText(/Classified alert as monsoon_disruption/i)).toBeVisible();

    // Approve first transfer proposal
    await page.getByRole('button', { name: 'Approve Transfer' }).first().click();
    await expect(page.getByRole('button', { name: 'Mark Dispatched' }).first()).toBeVisible();

    const axeEn = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axeEn.violations).toEqual([]);

    // Switch to Hindi and re-check accessibility & overflow
    await page.getByRole('button', { name: 'हिन्दी में देखें' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');

    const overflowAfter = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflowAfter).toBe(false);

    const axeHi = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axeHi.violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('refuses cross-origin requests with 403 and malformed JSON with 400', async ({
    request,
  }) => {
    const crossSite = await request.get('/api/health', {
      headers: { Origin: 'https://untrusted.example' },
    });
    expect(crossSite.status()).toBe(403);

    const malformed = await request.post('/api/intelligence/plan', {
      headers: { 'Content-Type': 'application/json' },
      data: '{invalid-json',
    });
    expect(malformed.status()).toBe(400);
  });
});
