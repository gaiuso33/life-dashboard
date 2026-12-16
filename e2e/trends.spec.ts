import { expect, test } from '@playwright/test';
import { APP, DESKTOP, PHONE, expectNoA11yViolations, newContext, openTab } from './helpers';

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`body: energy, sleep and sessions over time, with a table and no sideways scroll (${name})`, async ({ browser }) => {
    const ctx = await newContext(browser, { viewport });
    const page = await ctx.newPage();
    await page.goto(APP);
    await page.getByRole('button', { name: 'Look around with sample data first' }).click();
    await openTab(page, 'Body');
    const panel = page.locator('section[aria-labelledby="trends-title"]');
    await expect(panel.getByRole('img')).toHaveCount(3);
    await panel.getByRole('radio', { name: 'Four-week' }).click();
    await expect(panel.getByRole('img').first()).toHaveAttribute('aria-label', /four weeks/);
    await panel.getByText('Show the numbers').click();
    await expect(panel.getByRole('table')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await expectNoA11yViolations(page, `trends (${name})`);
    await ctx.close();
  });
}
