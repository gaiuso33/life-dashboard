import { expect, test } from '@playwright/test';
import { APP, PHONE, expectNoA11yViolations, newContext, openTab, setUpEmptyDashboard } from './helpers';

test('train: open a guide, pause the animation to see both positions, close it (phone)', async ({ browser }) => {
  const ctx = await newContext(browser, { viewport: PHONE });
  const page = await ctx.newPage();
  await page.goto(APP);
  await setUpEmptyDashboard(page);
  await openTab(page, 'Train');

  const first = page.locator('li.exercise').first();
  const name = (await first.locator('h3').innerText()).trim();
  await first.getByRole('button', { name: `Show guide for ${name}` }).click();
  const panel = first.getByRole('region', { name: /How to do/ });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('heading', { name: 'Steps' })).toBeVisible();
  await expect(panel.getByRole('img', { name: /Animation of/ })).toBeVisible();
  await expect(panel.getByText('not medical advice')).toBeVisible();
  await expectNoA11yViolations(page, 'exercise guide');

  // Paused: shows the start and end positions side by side.
  await panel.getByRole('button', { name: 'Pause animation' }).click();
  await expect(panel.getByRole('img', { name: /start position/ })).toBeVisible();
  await expect(panel.getByRole('img', { name: /end position/ })).toBeVisible();
  await panel.getByRole('button', { name: 'Play animation' }).click();
  await expect(panel.getByRole('img', { name: /Animation of/ })).toBeVisible();

  await panel.getByRole('button', { name: 'Close guide' }).click();
  await expect(panel).toHaveCount(0);
  await ctx.close();
});

test('train: with reduced motion the guide starts paused, and the mobility routine has guides too', async ({ browser }) => {
  const ctx = await newContext(browser, { viewport: PHONE, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(APP);
  await setUpEmptyDashboard(page);
  await openTab(page, 'Train');
  await page.getByRole('tab', { name: /Mobility/ }).click();
  await page.getByRole('button', { name: 'Show guide for Cat-cow' }).click();
  await expect(page.getByRole('region', { name: 'How to do Cat-cow' })).toBeVisible();
  await page.getByRole('button', { name: 'Show guide for Deep bodyweight squat hold' }).click();
  await expect(page.getByRole('img', { name: /start position/ })).toBeVisible();
  await ctx.close();
});
