import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

async function assertNoOverflowAndAccessible(page: Page): Promise<void> {
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasOverflow).toBe(false);
  const axeResult = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(axeResult.violations).toEqual([]);
}

test.describe('MediLoom multi-page landing & clinical workspace', () => {
  test('walks landing to all 5 feature pages, toggles Hindi, and passes WCAG 2.2 AA', async ({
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
    const howBox = await page.locator('#how-heading').boundingBox();
    const view = page.viewportSize();
    if (howBox && view) {
      expect(howBox.y).toBeGreaterThanOrEqual(view.height - 2);
    }
    await page.getByRole('button', { name: 'Simulate FEFO rescue' }).click();
    await expect(page.getByText('14.4d stabilized')).toBeVisible();
    await assertNoOverflowAndAccessible(page);

    // Enter multi-page workspace at /app/overview
    await page.locator('.landing-primary-btn').first().click();
    await expect(page).toHaveURL(/\/app\/overview$/);
    await expect(page.getByRole('heading', { name: 'Decision Intelligence Brief' })).toBeVisible();

    await page.getByRole('radio', { name: 'Outbreak Surge (+40%)' }).click();
    await page.getByRole('button', { name: 'Apply Alert Context' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await page.getByRole('button', { name: 'Try dengue flood alert' }).click();
    await page.getByRole('button', { name: 'Apply Alert Context' }).click();
    await expect(page.getByText(/Classified alert as/i)).toBeVisible();

    // Visit dedicated pages via visible desktop sidebar or mobile bottom tabs
    await page.locator('nav a[href="/app/stockout"]:visible').first().click();
    await expect(
      page.getByRole('heading', { name: '14-Day Stockout Runway Forecast' }),
    ).toBeVisible();

    await page.locator('nav a[href="/app/expiry"]:visible').first().click();
    await expect(
      page.getByRole('heading', { name: 'FEFO Expiry Wastage Intelligence' }),
    ).toBeVisible();

    await page.locator('nav a[href="/app/redistribution"]:visible').first().click();
    await expect(page.getByRole('button', { name: 'Approve Transfer' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Approve Transfer' }).first().click();
    await expect(page.getByRole('button', { name: 'Mark Dispatched' }).first()).toBeVisible();

    await page.locator('nav a[href="/app/procurement"]:visible').first().click();
    await expect(page.getByRole('heading', { name: 'Net Procurement Schedule' })).toBeVisible();
    await assertNoOverflowAndAccessible(page);

    // Switch to Hindi and re-check layout + accessibility
    await page.locator('button[lang="hi"]:visible').first().click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await assertNoOverflowAndAccessible(page);
    expect(errors).toEqual([]);
  });

  test('supports direct deep-links and blocks untrusted requests', async ({ page, request }) => {
    const deepLinkResponse = await page.goto('/app/stockout');
    expect(deepLinkResponse?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { name: '14-Day Stockout Runway Forecast' }),
    ).toBeVisible();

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
