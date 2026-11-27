import { expect, test } from '@playwright/test';

test('sidebar state persists after reload and responds to the keyboard shortcut', async ({
    page,
}) => {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.waitForLoadState('networkidle');

    const sidebar = page.locator('[data-slot="sidebar"][data-state]');
    const groups = sidebar.locator(
        '[data-slot="sidebar-content"] [data-slot="sidebar-group"]',
    );
    await expect(groups).toHaveCount(2);
    await expect(groups.nth(0)).toContainText('Platform');
    await expect(groups.nth(1)).toContainText('System');
    await expect(
        groups.nth(1).getByRole('link', { name: 'Configuration' }),
    ).toBeVisible();
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');

    await page.keyboard.press('Control+b');
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
    await expect(
        page.getByRole('button', { name: 'RBAC', exact: true }),
    ).toBeVisible();
});
