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
    await expect(page.locator('#rbac-navigation')).toHaveCSS(
        'animation-name',
        'collapsible-down',
    );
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
    ).toHaveAttribute('aria-current', 'page');
});

test('submenu respects reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'RBAC', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#rbac-navigation')).toHaveCSS(
        'animation-name',
        'none',
    );
    await expect(
        page.locator('#rbac-navigation').getByRole('link', { name: 'Groups' }),
    ).toBeVisible();
});

test('collapsed sidebar opens the RBAC popup with keyboard and navigates', async ({
    page,
}) => {
    await page.setViewportSize({ width: 900, height: 800 });
    const sidebar = page.locator('[data-slot="sidebar"][data-state]');
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    const rbac = page.getByRole('button', { name: 'RBAC', exact: true });
    await expect(rbac).not.toHaveAttribute('data-active');
    await rbac.hover();
    await expect(
        page.locator('[data-slot="tooltip-content"]').getByText('RBAC'),
    ).toBeVisible();
    await page.mouse.move(0, 0);
    await rbac.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu');
    await expect(rbac).toHaveAttribute('data-active', '');
    await expect(menu.getByRole('menuitem', { name: 'Groups' })).toBeVisible();
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(rbac).not.toHaveAttribute('data-active');
    await expect(rbac).toBeFocused();
    await rbac.click();
    await menu.getByRole('menuitem', { name: 'Groups' }).click();
    await expect(page).toHaveURL(/\/admin\/groups$/);
    await rbac.click();
    const current = menu.getByRole('menuitem', { name: 'Groups' });
    const other = menu.getByRole('menuitem', { name: 'Users' });
    await expect(current).toHaveAttribute('aria-current', 'page');
    await expect(other).not.toHaveAttribute('aria-current');
    await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
    const currentBackground = await current.evaluate(
        (el) => getComputedStyle(el).backgroundColor,
    );
    const otherBackground = await other.evaluate(
        (el) => getComputedStyle(el).backgroundColor,
    );
    expect(currentBackground).not.toBe(otherBackground);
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

test('the RBAC submenu card opens only when selected', async ({ page }) => {
    const rbac = page.getByRole('button', { name: 'RBAC', exact: true });
    await rbac.hover();
    await expect(rbac).toHaveAttribute('aria-expanded', 'false');
    await rbac.click();
    await expect(rbac).toHaveAttribute('aria-expanded', 'true');
    const card = rbac.locator('xpath=ancestor::*[@data-slot="collapsible"]');
    await expect(card).toBeVisible();
    await expect(card).toContainText('Users');
    await expect(card).toHaveCSS(
        'background-color',
        await rbac.evaluate((element) => {
            const probe = document.createElement('div');
            probe.style.backgroundColor = 'var(--sidebar-accent)';
            element.appendChild(probe);
            const color = getComputedStyle(probe).backgroundColor;
            probe.remove();
            return color;
        }),
    );
    await expect(page.locator('#rbac-navigation')).toHaveCSS(
        'animation-name',
        'collapsible-down',
    );
    await page.mouse.move(0, 0);
    await expect(rbac).toHaveAttribute('aria-expanded', 'true');
    const closing = await rbac.evaluate(async (element) => {
        element.click();
        await new Promise(requestAnimationFrame);
        const card = element.closest('[data-slot="collapsible"]')!;
        return {
            background: getComputedStyle(card).backgroundColor,
            animation: getComputedStyle(
                card.querySelector('[data-slot="collapsible-content"]')!,
            ).animationName,
        };
    });
    expect(closing.background).not.toBe('rgba(0, 0, 0, 0)');
    expect(closing.animation).toBe('collapsible-up');
    await expect(rbac).toHaveAttribute('aria-expanded', 'false');
});

test('active submenu contrasts with its card in light and dark themes', async ({
    page,
}) => {
    const rbac = page.getByRole('button', { name: 'RBAC', exact: true });
    await rbac.click();
    await page
        .locator('#rbac-navigation')
        .getByRole('link', { name: 'Users' })
        .click();
    const active = page
        .locator('#rbac-navigation')
        .getByRole('link', { name: 'Users' });
    const card = rbac.locator('xpath=ancestor::*[@data-slot="collapsible"]');
    for (const dark of [false, true]) {
        await page.evaluate(
            (dark) => document.documentElement.classList.toggle('dark', dark),
            dark,
        );
        const colors = await active.evaluate((element) => ({
            item: getComputedStyle(element).backgroundColor,
            card: getComputedStyle(
                element.closest('[data-slot="collapsible"]')!,
            ).backgroundColor,
        }));
        expect(colors.item).not.toBe(colors.card);
        await expect(card).toBeVisible();
    }
});

test('submenu hover contrasts with the expanded card in both themes', async ({
    page,
}) => {
    const rbac = page.getByRole('button', { name: 'RBAC', exact: true });
    await rbac.click();
    const item = page
        .locator('#rbac-navigation')
        .getByRole('link', { name: 'Groups' });
    for (const dark of [false, true]) {
        await page.evaluate(
            (dark) => document.documentElement.classList.toggle('dark', dark),
            dark,
        );
        await item.hover();
        const colors = await item.evaluate((element) => ({
            item: getComputedStyle(element).backgroundColor,
            card: getComputedStyle(
                element.closest('[data-slot="collapsible"]')!,
            ).backgroundColor,
        }));
        expect(colors.item).not.toBe(colors.card);
    }
});

test('RBAC title is active when a child page is active', async ({ page }) => {
    await page.goto('/admin/users');
    const rbac = page.getByRole('button', { name: 'RBAC', exact: true });
    await expect(rbac).toHaveAttribute('aria-expanded', 'false');
    await expect(rbac).toHaveAttribute('data-active', '');
    const card = rbac.locator('xpath=ancestor::*[@data-slot="collapsible"]');
    await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await rbac.click();
    await expect(rbac).toHaveAttribute('aria-expanded', 'true');
    await expect(
        page.locator('#rbac-navigation').getByRole('link', { name: 'Users' }),
    ).toHaveAttribute('aria-current', 'page');
    await rbac.click();
    await expect(rbac).toHaveAttribute('data-active', '');
    await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});
