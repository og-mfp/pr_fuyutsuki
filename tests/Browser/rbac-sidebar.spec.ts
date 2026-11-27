import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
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
});

test('RBAC expands with keyboard and highlights the current page', async ({
    page,
}) => {
    const rbac = page.getByRole('button', { name: 'RBAC', exact: true });
    await expect(rbac).toHaveAttribute('aria-expanded', 'false');
    await rbac.focus();
    await page.keyboard.press('Enter');
    await expect(rbac).toHaveAttribute('aria-expanded', 'true');
    for (const name of ['Users', 'Groups', 'Permissions', 'Activity Logs']) {
        await expect(
            page.getByRole('link', { name, exact: true }),
        ).toBeVisible();
    }
    await page.getByRole('link', { name: 'Users', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/users$/);
    await expect(
        page
            .locator('#rbac-navigation')
            .getByRole('link', { name: 'Users', exact: true }),
    ).toHaveAttribute('data-active', 'true');
});

test('collapsed desktop sidebar opens RBAC with keyboard', async ({ page }) => {
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    const rbac = page.getByRole('button', { name: 'RBAC', exact: true });
    await expect(rbac).toHaveAttribute('aria-expanded', 'false');
    await rbac.focus();
    await page.keyboard.press('Enter');
    await expect(rbac).toHaveAttribute('aria-expanded', 'true');
    await expect(
        page.locator('#rbac-navigation').getByRole('link', { name: 'Groups' }),
    ).toBeVisible();
});

test('mobile sidebar opens the submenu and navigates', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-slot="sidebar"][data-state]')).toHaveCount(
        0,
    );
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await page.getByRole('button', { name: 'RBAC', exact: true }).click();
    await page
        .locator('#rbac-navigation')
        .getByRole('link', { name: 'Groups' })
        .click();
    await expect(page).toHaveURL(/\/admin\/groups$/);
});

for (const [permissions, expected] of [
    [[], []],
    [['users.view'], []],
    [['admin.access'], []],
    [
        ['admin.access', 'users.view', 'audit.view'],
        ['Users', 'Activity Logs'],
    ],
] as const) {
    test(`RBAC respects permissions: ${permissions.join(',') || 'none'}`, async ({
        page,
    }) => {
        await page.goto('/admin/groups');
        const groupToggle = page.getByRole('button', {
            name: 'RBAC',
            exact: true,
        });
        await expect(groupToggle).toHaveAttribute('aria-expanded', 'true');
        await groupToggle.click();
        await expect(groupToggle).toHaveAttribute('aria-expanded', 'false');
        await page.route('**/dashboard', async (route) => {
            expect(route.request().headers()['x-inertia']).toBeTruthy();
            const response = await route.fetch();
            const payload = await response.json();
            payload.props.auth.user.permissions = permissions;
            await route.fulfill({ response, json: payload });
        });
        await page
            .getByRole('link', { name: 'Dashboard', exact: true })
            .first()
            .click();
        await expect(page).toHaveURL(/\/dashboard$/);
        const rbac = page.getByRole('button', { name: 'RBAC', exact: true });
        if (expected.length === 0) {
            await expect(rbac).toHaveCount(0);
        } else {
            if ((await rbac.getAttribute('aria-expanded')) === 'false') {
                await rbac.click();
            }
            for (const name of [
                'Users',
                'Groups',
                'Permissions',
                'Activity Logs',
            ]) {
                await expect(
                    page
                        .locator('#rbac-navigation')
                        .getByRole('link', { name, exact: true }),
                ).toHaveCount(expected.includes(name as never) ? 1 : 0);
            }
        }
    });
}
