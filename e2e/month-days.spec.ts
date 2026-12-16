import { expect, test } from '@playwright/test';
import { APP, DESKTOP, PHONE, expectNoA11yViolations, newContext, openTab, setUpEmptyDashboard } from './helpers';

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`month: Sundays are marked as review days and the day panel says so, with study time (${name})`, async ({ browser }) => {
    const ctx = await newContext(browser, { viewport });
    const page = await ctx.newPage();
    await page.goto(APP);
    await setUpEmptyDashboard(page);
    await page.getByRole('group', { name: /^Studied/ }).getByRole('button', { name: 'Add 30 minutes of study' }).click();

    await openTab(page, 'Month');
    // 11 Oct 2026 is a Sunday.
    const sunday = page.getByRole('button', { name: /^Sunday.*11.*weekly review day/ });
    await expect(sunday).toBeVisible();
    expect(await page.getByRole('button', { name: /weekly review day/ }).count()).toBeGreaterThanOrEqual(4);
    await sunday.click();
    await expect(page.getByText('Weekly review day: look back at the week')).toBeVisible();
    await page.getByRole('button', { name: /^Friday.*9/ }).click();
    await expect(page.getByText('Studied 30 min.')).toBeVisible();
    await expect(page.getByText('Weekly review day: look back')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await expectNoA11yViolations(page, `month with review days (${name})`);
    await ctx.close();
  });
}
