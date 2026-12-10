import { expect, test, type Page } from '@playwright/test';

async function login(page: Page) {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
}

test.beforeEach(async ({ page }) => login(page));

test('authenticated shell keeps one topbar and one main landmark', async ({
    page,
}) => {
    const inset = page.locator('[data-slot="sidebar-inset"]');
    await expect(inset.locator(':scope > header')).toHaveCount(1);
    await expect(inset.locator(':scope > header')).toHaveCSS(
        'margin-bottom',
        '20px',
    );
    await expect(inset.locator(':scope > header')).toHaveCSS(
        'margin-left',
        '12px',
    );
    await expect(inset.locator(':scope > header')).toHaveCSS(
        'margin-top',
        '12px',
    );
    const pageContent = inset.locator(
        ':scope > [data-slot="app-page-content"]',
    );
    await expect(pageContent).toBeVisible();
    await expect(pageContent).toHaveCSS('margin-left', '12px');
    await expect(pageContent).toHaveCSS('margin-right', '12px');
    await expect(pageContent).toHaveCSS('border-radius', '12px');
    expect(
        await inset.evaluate((root) => {
            const header = root.querySelector(':scope > header');
            return Boolean(
                header &&
                getComputedStyle(header).backgroundColor !==
                    getComputedStyle(root).backgroundColor,
            );
        }),
    ).toBe(true);
    await expect
        .poll(() =>
            pageContent.evaluate(
                (element) => getComputedStyle(element).backgroundColor,
            ),
        )
        .not.toBe('rgba(0, 0, 0, 0)');
    await expect(
        pageContent.locator('[data-slot="workspace-main"] main'),
    ).toHaveCount(0);
    await expect(page.getByRole('button', { name: /sidebar/i })).toBeVisible();
    await expect(
        page.getByRole('navigation', { name: /breadcrumb/i }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Open split view' }).click();
    await expect(inset.locator(':scope > header')).toContainText(
        'Close split view',
    );
    await expect(
        pageContent.locator('[data-slot="workspace-main"]'),
    ).toBeVisible();
    await expect(pageContent).toHaveCSS('margin-left', '0px');
    await expect(pageContent).toHaveCSS('border-radius', '0px');
    const workspaceCanvas = pageContent.locator('[data-slot="workspace-main"]');
    await expect(workspaceCanvas).toHaveCSS('padding-top', '0px');
    await expect(workspaceCanvas).toHaveCSS('padding-right', '12px');
    await expect(workspaceCanvas).toHaveCSS('padding-bottom', '12px');
    await expect(workspaceCanvas).toHaveCSS('padding-left', '12px');
    await expect(
        pageContent.locator('[data-slot="workspace-main"] main'),
    ).toHaveCount(0);
});

test('saved theme is applied before page styles render', async ({
    page,
    context,
}) => {
    await page.evaluate(() => localStorage.setItem('appearance', 'dark'));
    await context.addCookies([
        { name: 'appearance', value: 'light', url: 'http://127.0.0.1:8765' },
    ]);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});

test('pane navigation is independent and closing returns to the active pane', async ({
    page,
}) => {
    await page.getByRole('button', { name: 'Open split view' }).click();
    await expect(page.getByText('Platform', { exact: true })).toBeVisible();
    const appContent = page.locator('[data-slot="sidebar-inset"]');
    const globalHeader = appContent.locator(':scope > header');
    const workspaceMain = appContent.locator(
        ':scope > [data-slot="app-page-content"] > [data-slot="workspace-main"]',
    );
    const appPageContent = appContent.locator(
        ':scope > [data-slot="app-page-content"]',
    );
    await expect(globalHeader).toContainText('Close split view');
    await expect(workspaceMain).toBeVisible();
    expect(
        await workspaceMain.evaluate((region) => {
            const pane = region.querySelector('section');
            if (!pane) return Number.POSITIVE_INFINITY;
            return (
                region.getBoundingClientRect().bottom -
                pane.getBoundingClientRect().bottom
            );
        }),
    ).toBeLessThanOrEqual(24);
    expect(
        await appPageContent.evaluate((content) => {
            const workspace = content.querySelector(
                '[data-slot="workspace-main"]',
            );
            if (!workspace) return Number.POSITIVE_INFINITY;
            return (
                content.getBoundingClientRect().bottom -
                workspace.getBoundingClientRect().bottom
            );
        }),
    ).toBeLessThanOrEqual(20);
    await expect
        .poll(() =>
            globalHeader.evaluate(
                (element) => getComputedStyle(element).marginBottom,
            ),
        )
        .toBe('20px');
    await expect
        .poll(() =>
            appContent.evaluate((element) => getComputedStyle(element).rowGap),
        )
        .toBe('normal');
    expect(
        await globalHeader.evaluate((header) => {
            const styles = getComputedStyle(header);
            const border = parseFloat(styles.borderBottomWidth);
            const shadow = styles.boxShadow !== 'none';
            return border >= 1 || shadow;
        }),
    ).toBe(true);
    expect(
        await appContent.evaluate((content) => {
            const header = content.querySelector(':scope > header');
            const main = content.querySelector(
                ':scope > [data-slot="app-page-content"] > [data-slot="workspace-main"]',
            );
            return Boolean(
                header &&
                main &&
                getComputedStyle(header).backgroundColor !==
                    getComputedStyle(main).backgroundColor,
            );
        }),
    ).toBe(true);
    expect(
        await appContent.evaluate((content) => {
            const header = content.querySelector(':scope > header');
            const main = content.querySelector(
                ':scope > [data-slot="app-page-content"] > [data-slot="workspace-main"]',
            );
            if (!main) return false;
            const mainRect = main.getBoundingClientRect();
            const headerRect = header?.getBoundingClientRect();
            return Boolean(
                headerRect &&
                headerRect.bottom <= mainRect.top &&
                getComputedStyle(main).overflowY === 'auto',
            );
        }),
    ).toBe(true);
    await expect(
        page.getByText('Two-pane workspace', { exact: true }),
    ).toHaveCount(0);
    await expect(
        page.locator('label').filter({ hasText: 'Window A' }),
    ).toHaveClass(/sr-only/);
    await expect(
        page.locator('label').filter({ hasText: 'Window B' }),
    ).toHaveClass(/sr-only/);
    const moveWindowA = page.getByRole('button', {
        name: 'Move Window A to the other position',
    });
    await moveWindowA.focus();
    await page.keyboard.press('Enter');
    await expect
        .poll(async () => {
            const a = await page
                .locator('section[aria-label="Window A"]')
                .boundingBox();
            const b = await page
                .locator('section[aria-label="Window B"]')
                .boundingBox();
            return Boolean(a && b && b.x < a.x);
        })
        .toBe(true);
    const paneA = page.frameLocator('iframe[title^="Window A"]');
    const paneB = page.frameLocator('iframe[title^="Window B"]');
    await expect(
        page.locator('section[aria-label="Window A"] > header'),
    ).toBeVisible();
    await expect(
        page.locator('section[aria-label="Window B"] > header'),
    ).toBeVisible();
    await expect(
        page.locator('section[aria-label="Window A"] > header'),
    ).toContainText('Window A');
    await expect(
        page.locator('section[aria-label="Window B"] > header'),
    ).toContainText('Window B');
    await expect(
        page.locator('section[aria-label="Window A"] > header'),
    ).toContainText('Dashboard');
    await expect(
        page.locator('section[aria-label="Window B"] > header'),
    ).toContainText('Dashboard');
    await expect(
        page.locator('[aria-label="Window A main view"]'),
    ).toBeVisible();
    await expect(
        page.locator('[aria-label="Window B main view"]'),
    ).toBeVisible();
    await expect(paneA.getByText(/Welcome,/)).toBeVisible();
    await expect(paneB.getByText(/Welcome,/)).toBeVisible();
    await expect(paneA.getByText('Platform', { exact: true })).toHaveCount(0);

    await page.getByRole('combobox', { name: 'Window B' }).click();
    await page.getByPlaceholder('Search pages').fill('Users');
    await page.getByRole('option', { name: 'Users' }).click();
    await expect(page.locator('iframe[title^="Window B"]')).toHaveAttribute(
        'src',
        '/admin/users',
    );
    await expect(page.locator('iframe[title^="Window A"]')).toHaveAttribute(
        'src',
        '/dashboard',
    );
    await expect(
        page.locator('section[aria-label="Window B"]'),
    ).toHaveAttribute('aria-current', 'true');

    await page.getByRole('combobox', { name: 'Window B' }).click();
    await page.getByPlaceholder('Search pages').fill('Dashboard');
    await page.getByRole('option', { name: 'Dashboard' }).click();
    await paneB.getByRole('link', { name: 'Open administration' }).click();
    await expect(
        paneB.getByRole('heading', { name: 'Administration' }),
    ).toBeVisible();
    await expect(page.locator('#workspace-pane-0')).toHaveAttribute(
        'src',
        '/dashboard',
    );

    const topLevelDocumentRequests: string[] = [];
    const countTopLevelDocumentRequest = (
        request: import('@playwright/test').Request,
    ) => {
        if (
            request.isNavigationRequest() &&
            request.frame() === page.mainFrame()
        ) {
            topLevelDocumentRequests.push(request.url());
        }
    };
    page.on('request', countTopLevelDocumentRequest);
    await page.getByRole('button', { name: 'Close split view' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    expect(topLevelDocumentRequests).toEqual([]);
    page.off('request', countTopLevelDocumentRequest);
});

test('sidebar navigation targets the active pane only while split view is open', async ({
    page,
}) => {
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Open split view' }).click();
    await page.getByRole('combobox', { name: 'Window B' }).click();
    await expect(
        page.locator('section[aria-label="Window B"]'),
    ).toHaveAttribute('aria-current', 'true');
    await page
        .frameLocator('iframe[title^="Window A"]')
        .locator('body')
        .dispatchEvent('pointerdown', { bubbles: true });
    await expect(
        page.locator('section[aria-label="Window A"]'),
    ).toHaveAttribute('aria-current', 'true');
    await page
        .frameLocator('iframe[title^="Window B"]')
        .locator('body')
        .dispatchEvent('pointerdown', { bubbles: true });
    await expect(
        page.locator('section[aria-label="Window B"]'),
    ).toHaveAttribute('aria-current', 'true');
    if (
        (await page
            .getByRole('button', { name: 'RBAC', exact: true })
            .getAttribute('aria-expanded')) === 'false'
    ) {
        await page.getByRole('button', { name: 'RBAC', exact: true }).click();
    }
    await page.getByRole('link', { name: 'Users', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.locator('#workspace-pane-1')).toHaveAttribute(
        'src',
        '/admin/users',
    );
    await expect(page.locator('#workspace-pane-0')).toHaveAttribute(
        'src',
        '/dashboard',
    );
    await expect(
        page.locator('section[aria-label="Window B"]'),
    ).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('#workspace-pane-1')).toHaveAttribute(
        'title',
        /^Window B: Users/,
    );

    await page.getByRole('button', { name: 'Close split view' }).click();
    if (
        (await page
            .getByRole('button', { name: 'RBAC', exact: true })
            .getAttribute('aria-expanded')) === 'false'
    ) {
        await page.getByRole('button', { name: 'RBAC', exact: true }).click();
    }
    await page.getByRole('link', { name: 'Users', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/users$/);
});

test('each pane shows its own spinner while its page navigates', async ({
    page,
}) => {
    let release: () => void = () => {};
    const blocked = new Promise<void>((resolve) => (release = resolve));
    const blockFrameNavigation = async (url: string) => {
        await page.route(url, async (route) => {
            if (
                route.request().isNavigationRequest() &&
                route.request().frame() !== page.mainFrame()
            ) {
                await blocked;
            }
            await route.continue();
        });
    };

    await blockFrameNavigation('**/dashboard');
    await page.getByRole('button', { name: 'Open split view' }).click();
    await expect(
        page.getByRole('status', { name: 'Loading Window A' }),
    ).toBeVisible();
    await expect(
        page.getByRole('status', { name: 'Loading Window B' }),
    ).toBeVisible();
    release();
    await expect(
        page.getByRole('status', { name: 'Loading Window A' }),
    ).toHaveCount(0);
    await expect(
        page.getByRole('status', { name: 'Loading Window B' }),
    ).toHaveCount(0);
    await page.unroute('**/dashboard');

    let releaseUsers: () => void = () => {};
    const usersBlocked = new Promise<void>(
        (resolve) => (releaseUsers = resolve),
    );
    await page.route('**/admin/users', async (route) => {
        if (route.request().isNavigationRequest()) await usersBlocked;
        await route.continue();
    });
    await page.getByRole('combobox', { name: 'Window B' }).click();
    await page.getByPlaceholder('Search pages').fill('Users');
    await page.getByRole('option', { name: 'Users' }).click();
    await expect(
        page.getByRole('status', { name: 'Loading Window B' }),
    ).toBeVisible();
    await expect(
        page.getByRole('status', { name: 'Loading Window A' }),
    ).toHaveCount(0);
    releaseUsers();
    await expect(
        page.getByRole('status', { name: 'Loading Window B' }),
    ).toHaveCount(0);
    await page.unroute('**/admin/users');

    let releaseAdmin: () => void = () => {};
    const adminBlocked = new Promise<void>(
        (resolve) => (releaseAdmin = resolve),
    );
    await page.route('**/admin', async (route) => {
        await adminBlocked;
        await route.continue();
    });
    await page.getByRole('combobox', { name: 'Window B' }).click();
    await page.getByPlaceholder('Search pages').fill('Dashboard');
    await page.getByRole('option', { name: 'Dashboard' }).click();
    await page
        .frameLocator('iframe[title^="Window B"]')
        .getByRole('link', { name: 'Open administration' })
        .click();
    await expect(
        page.getByRole('status', { name: 'Loading Window B' }),
    ).toBeVisible();
    await expect(
        page.getByRole('status', { name: 'Loading Window A' }),
    ).toHaveCount(0);
    releaseAdmin();
    await expect(
        page
            .frameLocator('iframe[title^="Window B"]')
            .getByRole('heading', { name: 'Administration' }),
    ).toBeVisible();
    await expect(
        page.getByRole('status', { name: 'Loading Window B' }),
    ).toHaveCount(0);
    await expect
        .poll(() =>
            page.evaluate(
                () =>
                    JSON.parse(
                        localStorage.getItem('ovenoz.workspace-split') ?? '{}',
                    ).panes?.[1],
            ),
        )
        .toBe('/admin');
    await page.reload();
    await expect(
        page
            .frameLocator('iframe[title^="Window B"]')
            .getByRole('heading', { name: 'Administration' }),
    ).toBeVisible();
});

test('split state restores after reload and suspends on a narrow viewport', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'Open split view' }).click();
    await page.getByRole('combobox', { name: 'Window B' }).click();
    await page.getByPlaceholder('Search pages').fill('Users');
    await page.getByRole('option', { name: 'Users' }).click();
    await page
        .locator('section[aria-label="Window A"]')
        .dragTo(page.locator('section[aria-label="Window B"]'), {
            sourcePosition: { x: 12, y: 12 },
            targetPosition: { x: 12, y: 12 },
        });
    await expect
        .poll(async () => {
            const a = await page
                .locator('section[aria-label="Window A"]')
                .boundingBox();
            const b = await page
                .locator('section[aria-label="Window B"]')
                .boundingBox();
            return Boolean(a && b && b.x < a.x);
        })
        .toBe(true);
    await page.reload();
    await expect(
        page.getByRole('button', { name: 'Close split view' }),
    ).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Toggle Sidebar' }),
    ).toBeVisible();
    await expect(page.locator('#workspace-pane-0')).toHaveAttribute(
        'title',
        /^Window A: Dashboard/,
    );
    await expect(page.locator('#workspace-pane-1')).toHaveAttribute(
        'title',
        /^Window B: Users/,
    );
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBe(true);
    await expect(
        page.getByRole('combobox', { name: 'Window A' }),
    ).toBeVisible();
    await expect(
        page.getByRole('combobox', { name: 'Window B' }),
    ).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('#workspace-pane-0')).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Open split view' }),
    ).toBeHidden();
    await expect(
        page.getByRole('button', { name: 'Toggle Sidebar' }),
    ).toBeVisible();
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBe(true);
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('#workspace-pane-1')).toHaveAttribute(
        'src',
        '/admin/users',
    );
    const paneASelector = page.getByRole('combobox', { name: 'Window A' });
    await expect(paneASelector).toBeEnabled();
    expect(
        await paneASelector.evaluate(
            (element) => getComputedStyle(element).transitionDuration,
        ),
    ).toBe('1e-05s');
    await paneASelector.focus();
    await page.keyboard.press('Enter');
    await page.getByPlaceholder('Search pages').fill('Users');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.locator('#workspace-pane-0')).toHaveAttribute(
        'src',
        '/admin/users',
    );
    await expect(
        page.locator('section[aria-label="Window A"]'),
    ).toHaveAttribute('aria-current', 'true');
});

test('disabling split view in a pane closes it and prevents restoring it', async ({
    page,
}) => {
    await page.goto('/admin/configuration');
    await page.getByRole('button', { name: 'Open split view' }).click();
    const pane = page.frameLocator('#workspace-pane-0');
    await pane.getByRole('switch', { name: 'Enable split view' }).click();
    await pane
        .locator('#configuration-form')
        .getByRole('button', { name: 'Save changes' })
        .click();
    await pane
        .getByRole('dialog', { name: 'Confirm change' })
        .getByLabel('Current password')
        .fill('catalog-test-password');
    await pane.getByRole('button', { name: 'Confirm and save' }).click();
    await expect(page.locator('[data-slot="workspace-main"]')).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Open split view' }),
    ).toHaveCount(0);
    await page.evaluate(() =>
        localStorage.setItem(
            'ovenoz.workspace-split',
            JSON.stringify({ enabled: true }),
        ),
    );
    await page.reload();
    await expect(
        page.getByRole('button', { name: 'Open split view' }),
    ).toHaveCount(0);
    await expect(page.locator('[data-slot="workspace-main"]')).toHaveCount(0);
    await page.getByRole('switch', { name: 'Enable split view' }).click();
    await page
        .locator('#configuration-form')
        .getByRole('button', { name: 'Save changes' })
        .click();
    await page
        .getByRole('dialog', { name: 'Confirm change' })
        .getByLabel('Current password')
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Confirm and save' }).click();
    await expect(
        page.getByRole('button', { name: 'Open split view' }),
    ).toBeVisible();
});

test('a setting change reaches other user sessions on reload', async ({
    page,
    browser,
}) => {
    test.setTimeout(60000);
    const userContext = await browser.newContext();
    try {
        const userPage = await userContext.newPage();
        await userPage.goto('/login');
        await userPage
            .getByLabel('Email', { exact: true })
            .fill('split-user@example.test');
        await userPage
            .getByLabel('Password', { exact: true })
            .fill('catalog-test-password');
        await userPage
            .getByRole('button', { name: 'Login', exact: true })
            .click();
        await expect(userPage).toHaveURL(/dashboard/);
        const closedPage = await userContext.newPage();
        await closedPage.goto('/dashboard');
        await userPage.getByRole('button', { name: 'Open split view' }).click();
        await expect(
            userPage.locator('[data-slot="workspace-main"]'),
        ).toBeVisible();

        await page.goto('/admin/configuration');
        await page.getByRole('switch', { name: 'Enable split view' }).click();
        await page
            .locator('#configuration-form')
            .getByRole('button', { name: 'Save changes' })
            .click();
        await page
            .getByRole('dialog', { name: 'Confirm change' })
            .getByLabel('Current password')
            .fill('catalog-test-password');
        await page.getByRole('button', { name: 'Confirm and save' }).click();
        await userPage.reload();
        await closedPage.reload();
        await expect(
            userPage.locator('[data-slot="workspace-main"]'),
        ).toHaveCount(0, { timeout: 15000 });
        await expect(
            userPage.getByRole('button', { name: 'Open split view' }),
        ).toHaveCount(0);
        await expect(
            closedPage.getByRole('button', { name: 'Open split view' }),
        ).toHaveCount(0, { timeout: 15000 });

        await page.getByRole('switch', { name: 'Enable split view' }).click();
        await page
            .locator('#configuration-form')
            .getByRole('button', { name: 'Save changes' })
            .click();
        await page
            .getByRole('dialog', { name: 'Confirm change' })
            .getByLabel('Current password')
            .fill('catalog-test-password');
        await page.getByRole('button', { name: 'Confirm and save' }).click();
        await userPage.reload();
        await closedPage.reload();
        await expect(
            userPage.getByRole('button', { name: 'Open split view' }),
        ).toBeVisible({ timeout: 15000 });
        await expect(
            closedPage.getByRole('button', { name: 'Open split view' }),
        ).toBeVisible({ timeout: 15000 });
    } finally {
        await userContext.close();
    }
});
