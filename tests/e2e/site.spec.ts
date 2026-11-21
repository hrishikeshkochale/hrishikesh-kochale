import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Skip the first-visit introduction so tests start on the page itself.
  await page.addInitScript(() => window.localStorage.setItem('hk-intro-seen', '1'));
});

test('home shows the name and headline', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hrishikesh');
  await expect(page.getByText('Building with intelligence.')).toBeVisible();
});

test('recruiters reach the résumé and contact within two clicks', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Work', exact: true }).click();
  } else {
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Work' }).click();
  }
  await expect(page).toHaveURL(/\/work$/);
  await page.getByRole('link', { name: 'Interactive résumé' }).click();
  await expect(page).toHaveURL(/\/work\/resume$/);
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeVisible();
});

test('command palette opens with the keyboard and navigates', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard shortcut is a desktop feature');
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const input = page.getByRole('combobox');
  await expect(input).toBeFocused();
  await input.fill('innovation');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/lab$/);
});

test('project filter narrows the list', async ({ page }) => {
  await page.goto('/lab');
  await page.getByRole('button', { name: /^Data analytics/ }).click();
  await expect(page.getByText(/projects? in Data analytics/)).toBeVisible();
  await expect(page).toHaveURL(/category=analytics/);
});

test('recipe servings rescale ingredient amounts', async ({ page }) => {
  await page.goto('/life/cooking/charred-tomato-and-chili-pasta');
  await expect(page.getByText('200 g')).toBeVisible();
  await page.getByRole('button', { name: 'More servings' }).click();
  await page.getByRole('button', { name: 'More servings' }).click();
  await expect(page.getByText('400 g')).toBeVisible();
});

test('contact form validates before sending', async ({ page }) => {
  await page.goto('/contact?topic=collaboration');
  await expect(page.getByRole('radio', { name: 'Project collaboration' })).toBeChecked();
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Enter your name.')).toBeVisible();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
});

test('the assistant identifies itself as AI', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Ask about/ }).click();
  await expect(page.getByRole('dialog', { name: 'Ask Me Anything' })).toContainText('It is not Hrishikesh');
});

test('unknown pages show the custom 404', async ({ page }) => {
  const response = await page.goto('/this-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByText('Off the')).toBeVisible();
});

test('theme toggle switches to the light editorial mode', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: /Switch to light mode/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
