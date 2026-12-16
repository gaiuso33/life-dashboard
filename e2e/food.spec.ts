import { expect, test } from '@playwright/test';
import { APP, DESKTOP, PHONE, expectNoA11yViolations, newContext, setUpEmptyDashboard, stored } from './helpers';

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`today: one tap adds a glass of water or a protein portion, and takes it back (${name})`, async ({ browser }) => {
    const ctx = await newContext(browser, { viewport });
    const page = await ctx.newPage();
    await page.goto(APP);
    await setUpEmptyDashboard(page);

    await expect(page.getByText('Water: 0 of 8 glasses')).toBeVisible();
    await expect(page.getByText('Protein: 0 of 4 portions')).toBeVisible();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Add a glass of water' }).click();
    await page.getByRole('button', { name: /^Add a protein portion/ }).click();
    await page.getByRole('button', { name: /^Add a protein portion/ }).click();
    await expect(page.getByText('Water: 3 of 8 glasses')).toBeVisible();
    await expect(page.getByText('Protein: 2 of 4 portions')).toBeVisible();
    await page.getByRole('button', { name: 'Remove a glass of water' }).click();
    await expect(page.getByText('Water: 2 of 8 glasses')).toBeVisible();
    await expectNoA11yViolations(page, `food rows (${name})`);
    await expect.poll(async () => JSON.stringify((await stored(page)).days)).toMatch(/"water":2.*"protein":2|"protein":2.*"water":2/);

    await page.reload();
    await expect(page.getByText('Water: 2 of 8 glasses')).toBeVisible();
    await page.getByRole('button', { name: 'Remove a glass of water' }).click();
    await page.getByRole('button', { name: 'Remove a glass of water' }).click();
    await expect(page.getByText('Water: 0 of 8 glasses')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove a glass of water' })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await ctx.close();
  });
}
