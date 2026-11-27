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
    await expect(page).toHaveURL(/dashboard/);
    await page.waitForLoadState('networkidle');
});

test('selecting Settings closes the profile menu before navigation completes', async ({
    page,
}) => {
    let release!: () => void;
    const blocked = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route('**/settings/profile', async (route) => {
        if (route.request().headers()['x-inertia']) await blocked;
        await route.continue();
    });
    try {
        await page.locator('[data-test="sidebar-menu-button"]').click();
        const menu = page.getByRole('menu');
        await expect(menu).toBeVisible();
        await menu.getByText('Settings', { exact: true }).click();
        await expect(menu).toBeHidden();
    } finally {
        release();
    }
    await expect(page).toHaveURL(/settings\/profile/);
});

test('profile menu has normal sidebar dropdown width', async ({ page }) => {
    await page.locator('[data-test="sidebar-menu-button"]').click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    const width = await menu.evaluate((element) =>
        parseFloat(getComputedStyle(element).width),
    );
    expect(width).toBeGreaterThanOrEqual(224);
    expect(width).toBeLessThan(500);
});

test('keyboard selection of Settings closes the menu and navigates', async ({
    page,
}) => {
    await page.locator('[data-test="sidebar-menu-button"]').click();
    const menu = page.getByRole('menu');
    const settings = menu.getByRole('menuitem', { name: 'Settings' });
    await settings.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/settings\/profile/);
});

test('selecting Log out closes the menu before logout completes', async ({
    page,
}) => {
    let release!: () => void;
    const blocked = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route('**/logout', async (route) => {
        await blocked;
        await route.continue();
    });
    try {
        await page.locator('[data-test="sidebar-menu-button"]').click();
        const menu = page.getByRole('menu');
        await menu.getByRole('menuitem', { name: 'Log out' }).click();
        await expect(menu).toBeHidden();
    } finally {
        release();
    }
    await expect(page).toHaveURL(/login/);
});

test('collapsed sidebar keeps the profile menu usable', async ({ page }) => {
    await page.locator('[data-slot="sidebar-trigger"]').click();
    await page.locator('[data-test="sidebar-menu-button"]').click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    const width = await menu.evaluate((element) =>
        parseFloat(getComputedStyle(element).width),
    );
    expect(width).toBeGreaterThanOrEqual(224);
    await expect(
        menu.getByRole('menuitem', { name: 'Settings' }),
    ).toBeVisible();
});
