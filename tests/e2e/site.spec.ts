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
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Expertise', exact: true }).click();
  } else {
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Expertise' }).click();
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
  await input.fill('timeline');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/journey$/);
});

test('the journey filters education and career', async ({ page }) => {
  await page.goto('/journey');
  await expect(page.getByRole('heading', { name: 'Executive Master of Science in Data Analytics' })).toBeVisible();
  await page.getByRole('button', { name: 'Career', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Executive Master of Science in Data Analytics' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Business Analyst Intern' })).toBeVisible();
});

test('project case studies show how the work flows', async ({ page }) => {
  await page.goto('/projects/snout-and-about');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Snout&About');
  await expect(page.getByRole('list', { name: 'How Snout&About works' })).toBeVisible();
  await expect(page.getByText('target').first()).toBeVisible();
});

test('old addresses redirect to the new pages', async ({ page }) => {
  await page.goto('/lab/respondqik');
  await expect(page).toHaveURL(/\/projects\/respondqik$/);
  await page.goto('/life/travel');
  await expect(page).toHaveURL(/\/hobbies$/);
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

test('theme toggle switches to light mode', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: /Switch to light mode/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
