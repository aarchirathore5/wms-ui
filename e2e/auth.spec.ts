import { credentials } from './support/env';
import { expect, test } from './support/fixtures';
import { LoginPage } from './support/pages';

// These tests start signed out (no saved storage state).
test.describe('authentication', () => {
  test('rejects a wrong password with a clear message and no session', async ({ page }) => {
    const { username } = credentials('technician');
    await page.goto('/login');
    const login = new LoginPage(page);

    await login.signIn(username, 'definitely-not-the-password');

    await expect(login.error).toContainText('No active account');
    await expect(page).toHaveURL(/\/login$/);
    expect(await page.evaluate(() => localStorage.getItem('wms.session'))).toBeNull();
  });

  test('a deep link survives the login redirect', async ({ page }) => {
    const { username, password } = credentials('auditor');

    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
    await new LoginPage(page).signIn(username, password);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Auditor dashboard' })).toBeVisible();
  });

  test('sign-in waits for a sleeping server instead of failing', async ({ page }) => {
    const { username, password } = credentials('technician');
    // Simulate a free-tier cold start: the health check fails for the first 6 seconds.
    const wakesAt = Date.now() + 6_000;
    await page.route('**/health/', (route) =>
      Date.now() < wakesAt ? route.fulfill({ status: 503, body: '' }) : route.continue(),
    );
    let loginSentAt = 0;
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().endsWith('/api/v1/auth/login/')) {
        loginSentAt = Date.now();
      }
    });

    await page.goto('/login');
    const notice = page.getByTestId('server-waking');
    await expect(notice).toBeVisible({ timeout: 10_000 });
    await new LoginPage(page).signIn(username, password);

    await expect(page.getByRole('heading', { name: 'Warehouse map' })).toBeVisible({ timeout: 15_000 });
    expect(loginSentAt).toBeGreaterThanOrEqual(wakesAt);
    await expect(notice).toBeHidden();
  });

  test('signing out ends the session for protected pages', async ({ page }) => {
    const { username, password } = credentials('technician');
    await page.goto('/login');
    await new LoginPage(page).signIn(username, password);
    await expect(page.getByRole('heading', { name: 'Warehouse map' })).toBeVisible();

    await page.getByTestId('account-menu').click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await page.goto('/shuttle');
    await expect(page).toHaveURL(/\/login$/);
  });
});
