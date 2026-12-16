import { expect, test } from '@playwright/test';
import { APP, DESKTOP, PHONE, expectNoA11yViolations, newContext, openTab, setUpEmptyDashboard, stored } from './helpers';

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`your own habits and goals: add, tick on Today, reorder, archive, and track a goal (${name})`, async ({ browser }) => {
    const ctx = await newContext(browser, { viewport });
    const page = await ctx.newPage();
    await page.goto(APP);
    await setUpEmptyDashboard(page);
    await expect(page.getByRole('group', { name: 'Your habits' })).toHaveCount(0);

    await openTab(page, 'Career');
    const habits = page.locator('section[aria-labelledby="habits-title"]');
    for (const h of ['Read', 'Pray', 'Call family']) {
      await habits.getByLabel('New habit').fill(h);
      await habits.getByRole('button', { name: 'Add habit' }).click();
    }
    await habits.getByRole('button', { name: 'Move Call family up' }).click();
    await habits.getByRole('button', { name: 'Rename Read' }).click();
    await habits.getByLabel('New name for Read').fill('Read 20 min');
    await habits.getByRole('button', { name: 'Save' }).click();
    await expect(habits.getByRole('listitem').first()).toContainText('Read 20 min');
    await habits.getByRole('button', { name: 'Archive Pray' }).click();
    for (const h of ['A', 'B', 'C']) {
      await habits.getByLabel('New habit').fill(h);
      await habits.getByRole('button', { name: 'Add habit' }).click();
    }
    await expect(habits.getByLabel('New habit')).toBeDisabled(); // five active: the cap
    await habits.getByText('Archived (1)').click();
    await expect(habits.getByRole('button', { name: 'Bring back Pray' })).toBeDisabled();

    const goals = page.locator('section[aria-labelledby="goals-title"]');
    await goals.getByLabel('Goal', { exact: true }).fill('Read 12 books');
    await goals.getByLabel('Target number').fill('12');
    await goals.getByLabel('Unit (optional)').fill('books');
    await goals.getByRole('button', { name: 'Add goal' }).click();
    await goals.getByRole('button', { name: 'Add progress to Read 12 books' }).click();
    await goals.getByLabel(/^Add to/).fill('3');
    await goals.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(goals.getByText('3 of 12 books (25%)')).toBeVisible();
    await expectNoA11yViolations(page, `habits and goals (${name})`);

    await openTab(page, 'Today');
    const pills = page.getByRole('group', { name: 'Your habits' });
    await expect(pills.getByRole('button')).toHaveCount(5);
    await expect(pills.getByRole('button').nth(1)).toHaveText('Call family');
    await pills.getByRole('button', { name: 'Call family' }).click();
    await expect(pills.getByRole('button', { name: 'Call family' })).toHaveAttribute('aria-pressed', 'true');
    await expectNoA11yViolations(page, `today with habits (${name})`);
    await expect.poll(async () => JSON.stringify((await stored(page)).days)).toContain('habits');
    await page.reload();
    await expect(page.getByRole('group', { name: 'Your habits' }).getByRole('button', { name: 'Call family' })).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await ctx.close();
  });
}
