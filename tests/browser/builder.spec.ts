import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('edit two colors from opposite panels and restore the saved configuration', async ({ page }) => {
  const review = page.getByRole('complementary');
  const card = page.getByRole('article', { name: 'Wyze Cam v4', exact: true });
  const cameraStep = page.getByRole('button', { name: /Choose your cameras/ });
  const total = review.locator('.total strong');

  await expect(total).toHaveText('$187.89');
  await expect(review.locator('.savings')).toContainText('$50.92');
  const removePan = review.getByRole('button', { name: 'Decrease Wyze Cam Pan v3 White quantity' });
  await removePan.click();
  await removePan.click();
  await card.getByRole('button', { name: 'Increase Wyze Cam v4 White quantity' }).click();
  await card.getByRole('button', { name: 'Black', exact: true }).click();
  await expect(card.getByLabel('Quantity of Wyze Cam v4 Black', { exact: true })).toHaveText('0');
  await card.getByRole('button', { name: 'Increase Wyze Cam v4 Black quantity' }).click();

  await expect(review.getByLabel('Quantity of Wyze Cam v4 White', { exact: true })).toHaveText('2');
  await expect(review.getByLabel('Quantity of Wyze Cam v4 Black', { exact: true })).toHaveText('1');
  await expect(review.getByRole('region', { name: 'Cameras' }).locator('.review-line')).toHaveCount(2);
  await expect(cameraStep).toContainText('1 selected');
  await expect(total).toHaveText('$195.87');

  const removeWhite = review.getByRole('button', { name: 'Decrease Wyze Cam v4 White quantity' });
  await removeWhite.click();
  await removeWhite.click();
  await card.getByRole('button', { name: 'White', exact: true }).click();
  await expect(card.getByLabel('Quantity of Wyze Cam v4 White', { exact: true })).toHaveText('0');
  await expect(card.getByRole('button', { name: 'Decrease Wyze Cam v4 White quantity' })).toBeDisabled();
  await expect(review.getByRole('region', { name: 'Cameras' }).locator('.review-line')).toHaveCount(1);
  await expect(review.getByLabel('Quantity of Wyze Cam v4 Black', { exact: true })).toHaveText('1');
  await expect(total).toHaveText('$139.91');
  await expect(review.locator('.savings')).toContainText('$40.92');

  await review.getByRole('button', { name: 'Save my system for later' }).click();
  await expect(page.getByText('System saved on this device.')).toBeVisible();
  await card.getByRole('button', { name: 'Increase Wyze Cam v4 White quantity' }).click();
  await page.reload();

  await expect(cameraStep).toHaveAttribute('aria-expanded', 'true');
  await expect(card.getByRole('button', { name: 'White', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(card.getByLabel('Quantity of Wyze Cam v4 White', { exact: true })).toHaveText('0');
  await expect(review.getByLabel('Quantity of Wyze Cam v4 Black', { exact: true })).toHaveText('1');
  await expect(total).toHaveText('$139.91');
});

test('advance through every step with the keyboard and close checkout with Escape', async ({ page }) => {
  const cameras = page.getByRole('button', { name: /Choose your cameras/ });
  await page.keyboard.press('Tab');
  await expect(cameras).toBeFocused();
  await expect(cameras).toHaveCSS('outline-style', 'solid');
  await cameras.press('Enter');
  await expect(cameras).toHaveAttribute('aria-expanded', 'false');
  await cameras.press('Space');
  for (const title of ['Choose your plan', 'Choose your sensors', 'Add extra protection']) {
    await page.getByRole('button', { name: 'Next: ' + title }).press('Enter');
    const heading = page.getByRole('button', { name: new RegExp('^' + title) });
    await expect(heading).toBeFocused();
    await expect(heading).toHaveAttribute('aria-expanded', 'true');
  }
  await page.getByRole('button', { name: 'Review your system' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Your security system' })).toBeFocused();
  await page.getByRole('button', { name: 'Checkout', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Checkout', exact: true })).toBeFocused();
});

test('load all catalog assets without horizontal scrolling', async ({ page }) => {
  await page.waitForLoadState('networkidle');
  expect(await page.locator('img').evaluateAll(images =>
    images.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
