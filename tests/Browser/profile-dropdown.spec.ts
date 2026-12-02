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

test('profile menu changes and persists the theme', async ({ page }) => {
    await page.locator('[data-test="sidebar-menu-button"]').click();
    const menu = page.getByRole('menu');
    await menu.getByRole('menuitem', { name: 'Theme' }).focus();
    await page.keyboard.press('Enter');
    await expect(menu.getByRole('menuitem', { name: 'Theme' })).toHaveAttribute(
        'aria-expanded',
        'true',
    );
    const themeCard = menu
        .getByRole('menuitem', { name: 'Theme' })
        .locator('xpath=ancestor::*[@data-slot="collapsible"]');
    await expect(themeCard).toHaveCSS(
        'background-color',
        await themeCard.evaluate((element) => {
            const probe = document.createElement('div');
            probe.style.backgroundColor = 'var(--accent)';
            element.appendChild(probe);
            const color = getComputedStyle(probe).backgroundColor;
            probe.remove();
            return color;
        }),
    );
    await expect(
        themeCard.locator('[data-slot="collapsible-content"]'),
    ).toHaveCSS('animation-name', 'collapsible-down');
    await expect(themeCard).toContainText('Dark');
    const dark = page.getByRole('menuitemradio', { name: 'Dark' });
    await dark.click();
    await expect(dark).toHaveAttribute('aria-checked', 'true');
    await page.mouse.move(0, 0);
    await menu.getByRole('menuitem', { name: 'Theme' }).focus();
    await expect(dark).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(
        dark.locator('[data-slot="dropdown-menu-radio-item-indicator"] svg'),
    ).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/dark/);
    const themeTitle = menu.getByRole('menuitem', { name: 'Theme' });
    await themeTitle.click();
    await expect(themeTitle).toHaveAttribute('aria-expanded', 'false');
    await page.mouse.move(0, 0);
    await menu.getByRole('menuitem', { name: 'Settings' }).focus();
    await expect(themeTitle).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(themeCard).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect
        .poll(() => page.evaluate(() => localStorage.getItem('appearance')))
        .toBe('dark');
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.locator('[data-test="sidebar-menu-button"]').click();
    await page.getByRole('menuitem', { name: 'Theme' }).hover();
    await expect(page.getByRole('menuitem', { name: 'Theme' })).toHaveAttribute(
        'aria-expanded',
        'false',
    );
    await page.getByRole('menuitem', { name: 'Theme' }).click();
    await expect(page.getByRole('menuitem', { name: 'Theme' })).toHaveAttribute(
        'aria-expanded',
        'true',
    );
    await page.getByRole('menuitemradio', { name: 'System' }).click();
    await expect
        .poll(() => page.evaluate(() => localStorage.getItem('appearance')))
        .toBe('system');
    await page.getByRole('menuitemradio', { name: 'Light' }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await expect
        .poll(() => page.evaluate(() => localStorage.getItem('appearance')))
        .toBe('light');
});

test('logout uses a full-width menu item with danger styling on hover', async ({
    page,
}) => {
    await page.locator('[data-test="sidebar-menu-button"]').click();
    const menu = page.getByRole('menu');
    const logout = menu.getByRole('menuitem', { name: 'Log out' });
    await expect(logout).toHaveAttribute('data-variant', 'default');
    const background = await logout.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
    );
    await logout.hover();
    await expect
        .poll(() =>
            logout.evaluate(
                (element) => getComputedStyle(element).backgroundColor,
            ),
        )
        .not.toBe(background);
    const widths = await logout.evaluate((element) => ({
        button: element.getBoundingClientRect().width,
        menu: element.parentElement!.getBoundingClientRect().width,
    }));
    expect(widths.button).toBeGreaterThanOrEqual(widths.menu - 10);
});

test('logout text and icon turn danger colored on hover and focus', async ({
    page,
}) => {
    await page.locator('[data-test="sidebar-menu-button"]').click();
    const logout = page.getByRole('menuitem', { name: 'Log out' });
    for (const dark of [false, true]) {
        await page.evaluate(
            (dark) => document.documentElement.classList.toggle('dark', dark),
            dark,
        );
        const expected = await logout.evaluate((element) => {
            const probe = document.createElement('span');
            probe.style.color = 'var(--destructive)';
            element.appendChild(probe);
            const color = getComputedStyle(probe).color;
            probe.remove();
            return color;
        });
        await page.mouse.move(0, 0);
        await page.getByRole('menuitem', { name: 'Settings' }).focus();
        await expect(logout.locator('svg')).not.toHaveCSS('color', expected);
        await logout.hover();
        await expect(logout).toHaveCSS('color', expected);
        await expect(logout.locator('svg')).toHaveCSS('color', expected);
        await page.mouse.move(0, 0);
        await logout.focus();
        await expect(logout).toHaveCSS('color', expected);
        await expect(logout.locator('svg')).toHaveCSS('color', expected);
    }
});

test('theme options highlight on hover in light and dark modes', async ({
    page,
}) => {
    await page.locator('[data-test="sidebar-menu-button"]').click();
    await page.getByRole('menuitem', { name: 'Theme' }).click();
    const option = page.getByRole('menuitemradio', { name: 'Light' });
    for (const dark of [false, true]) {
        await page.evaluate(
            (dark) => document.documentElement.classList.toggle('dark', dark),
            dark,
        );
        await option.hover();
        const colors = await option.evaluate((element) => ({
            item: getComputedStyle(element).backgroundColor,
            card: getComputedStyle(
                element.closest('[data-slot="collapsible"]')!,
            ).backgroundColor,
        }));
        expect(colors.item).not.toBe(colors.card);
    }
});
