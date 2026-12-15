import { expect, test } from '@playwright/test';
import { APP, DESKTOP, PHONE, expectNoA11yViolations, newContext, setUpEmptyDashboard, stored } from './helpers';

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`today: log hours slept and how rested you feel in two taps, and it survives a reload (${name})`, async ({ browser }) => {
    const ctx = await newContext(browser, { viewport });
    const page = await ctx.newPage();
    await page.goto(APP);
    await setUpEmptyDashboard(page);

    const slept = page.getByRole('group', { name: 'Slept' });
    await expect(slept).toBeVisible();
    // "Rested" only appears once hours are logged, so the check-in stays short.
    await expect(page.getByRole('group', { name: 'Rested' })).toHaveCount(0);
    await slept.getByRole('button', { name: '7 hours' }).click();
    await expect(slept.getByRole('button', { name: '7 hours' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('group', { name: 'Rested' }).getByRole('button', { name: 'Rested 4 of 5' }).click();
    await expectNoA11yViolations(page, `sleep check-in (${name})`);

    await expect.poll(async () => Object.values((await stored(page)).days).some((d) => (d as { sleep?: number; rested?: number }).sleep === 7 && (d as { rested?: number }).rested === 4)).toBe(true);
    await page.reload();
    await expect(page.getByRole('group', { name: 'Slept' }).getByRole('button', { name: '7 hours' })).toHaveAttribute('aria-pressed', 'true');

    // Tapping the same choice again clears it.
    await page.getByRole('group', { name: 'Slept' }).getByRole('button', { name: '7 hours' }).click();
    await expect(page.getByRole('group', { name: 'Rested' })).toHaveCount(0);
    await ctx.close();
  });
}
