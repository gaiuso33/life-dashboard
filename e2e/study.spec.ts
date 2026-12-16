import { expect, test } from '@playwright/test';
import { APP, DESKTOP, PHONE, expectNoA11yViolations, newContext, openTab, setUpEmptyDashboard, stored } from './helpers';

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`today: log study time in one tap and add a deadline from the month page (${name})`, async ({ browser }) => {
    const ctx = await newContext(browser, { viewport });
    const page = await ctx.newPage();
    await page.goto(APP);
    await setUpEmptyDashboard(page);

    const study = page.getByRole('group', { name: /^Studied/ });
    await study.getByRole('button', { name: 'Add 30 minutes of study' }).click();
    await study.getByRole('button', { name: 'Add 60 minutes of study' }).click();
    await expect(page.getByText('Studied: 1 h 30 min')).toBeVisible();
    await expectNoA11yViolations(page, `study row (${name})`);
    await expect.poll(async () => Object.values((await stored(page)).days).some((d) => (d as { study?: number }).study === 90)).toBe(true);
    await page.reload();
    await expect(page.getByText('Studied: 1 h 30 min')).toBeVisible();

    await openTab(page, 'Month');
    await page.getByPlaceholder(/^Rent/).fill('Chapter 4 draft');
    await page.getByRole('radio', { name: 'Deadline' }).click();
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.locator('.plan-list li', { hasText: 'Chapter 4 draft' })).toBeVisible();
    await expectNoA11yViolations(page, `month with a deadline (${name})`);

    await openTab(page, 'Today');
    await page.getByRole('group', { name: /^Studied/ }).getByRole('button', { name: 'Clear study time' }).click();
    await expect(page.getByText(/^Studied: /)).toHaveCount(0);
    await ctx.close();
  });
}
