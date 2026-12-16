import { expect, test } from '@playwright/test';
import { APP, DESKTOP, PHONE, expectNoA11yViolations, newContext, openTab, setUpEmptyDashboard } from './helpers';

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`advisor: write two lines for the week, they stay, and show next week as context (${name})`, async ({ browser }) => {
    const ctx = await newContext(browser, { viewport });
    const page = await ctx.newPage();
    await page.goto(APP);
    await setUpEmptyDashboard(page);
    await openTab(page, 'Advisor');
    await page.getByLabel('What went well?').fill('Trained three times');
    await page.getByLabel('What will you change?').fill('Sleep before midnight');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Saved.' })).toBeVisible();
    await expectNoA11yViolations(page, `reflection (${name})`);

    await page.reload();
    await openTab(page, 'Advisor');
    await expect(page.getByLabel('What went well?')).toHaveValue('Trained three times');

    // What was written for last week is shown on this week as context.
    await page.getByRole('radio', { name: 'Last week' }).click();
    await expect(page.getByLabel('What went well?')).toHaveValue('');
    await page.getByLabel('What will you change?').fill('Call family more');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.getByRole('radio', { name: 'This week' }).click();
    await expect(page.getByText('Last week you wanted to change: Call family more')).toBeVisible();
    await expect(page.getByLabel('What will you change?')).toHaveValue('Sleep before midnight');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await ctx.close();
  });
}
