import { expect, test } from '@playwright/test';
import { APP, DESKTOP, PHONE, expectNoA11yViolations, newContext, openTab, setUpEmptyDashboard } from './helpers';

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`advisor: a note on choosing a model and a cost estimate from prices you type, with no network call (${name})`, async ({ browser }) => {
    const ctx = await newContext(browser, { viewport });
    const page = await ctx.newPage();
    const outside: string[] = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (u.protocol.startsWith('http') && u.host !== new URL(APP).host) outside.push(r.url());
    });
    await page.goto(APP);
    await setUpEmptyDashboard(page);
    await openTab(page, 'Advisor');
    await expect(page.getByText('a small, cheap model is usually enough')).toBeVisible();
    await expect(page.getByText(/A chat question sends about [\d,]+ tokens/)).toBeVisible();
    await expect(page.getByText(/^Estimate, at most/)).toHaveCount(0);

    await page.getByLabel(/^Price per million input tokens/).fill('1');
    await page.getByLabel(/^Price per million output tokens/).fill('5');
    await page.getByLabel(/^Price per million output tokens/).blur();
    await expect(page.getByRole('status').filter({ hasText: /Estimate, at most: [\d.]+ per chat question/ })).toBeVisible();
    await expect(page.getByText(/can be out of date or wrong, not a bill/)).toBeVisible();
    await expectNoA11yViolations(page, `model note and cost (${name})`);

    await page.reload();
    await openTab(page, 'Advisor');
    await expect(page.getByLabel(/^Price per million input tokens/)).toHaveValue('1');
    expect(outside, 'nothing outside the app was contacted').toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await ctx.close();
  });
}
