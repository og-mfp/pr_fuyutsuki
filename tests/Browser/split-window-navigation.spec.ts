import { expect, test, type Page } from '@playwright/test';

type WindowName = 'A' | 'B';
const storageKey = 'fuyutsuki.workspace-split';
const pageErrors = new WeakMap<Page, string[]>();

function frame(page: Page, window: WindowName) {
    return page.frameLocator(`iframe[title^="Window ${window}:"]`);
}

function back(page: Page, window: WindowName) {
    return page.getByRole('button', {
        name: `Back in Window ${window}`,
        exact: true,
    });
}

function forward(page: Page, window: WindowName) {
    return page.getByRole('button', {
        name: `Forward in Window ${window}`,
        exact: true,
    });
}

async function selectPage(page: Page, window: WindowName, label: string) {
    await page
        .getByRole('combobox', { name: `Window ${window}`, exact: true })
        .click();
    await page.getByPlaceholder('Search pages', { exact: true }).fill(label);
    await page.getByRole('option', { name: label, exact: true }).click();
}

async function expectPane(page: Page, window: WindowName, path: string) {
    // Inertia navigation does not have to update the iframe's src attribute.
    await expect
        .poll(() =>
            page
                .locator(`iframe[title^="Window ${window}:"]`)
                .evaluate((node) => {
                    const location = (node as HTMLIFrameElement).contentWindow
                        ?.location;
                    return location
                        ? location.pathname + location.search + location.hash
                        : null;
                }),
        )
        .toBe(path);
    await expect
        .poll(() =>
            page.evaluate(
                ({ key, index }) =>
                    JSON.parse(localStorage.getItem(key) ?? '{}').panes?.[
                        index
                    ],
                { key: storageKey, index: window === 'A' ? 0 : 1 },
            ),
        )
        .toBe(path);
    await expect(
        page.getByRole('region', { name: `Window ${window} main view` }),
    ).toHaveAttribute('aria-busy', 'false');
}

async function expectSelector(page: Page, window: WindowName, label: string) {
    await expect(
        page.getByRole('combobox', { name: `Window ${window}`, exact: true }),
    ).toContainText(label);
}

async function openSplit(page: Page) {
    await page.getByRole('button', { name: 'Open split view' }).click();
    await expectPane(page, 'B', '/dashboard');
}

test.beforeEach(async ({ page }) => {
    const errors: string[] = [];
    pageErrors.set(page, errors);
    // pageerror includes exceptions from the embedded application frames.
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
});

test.afterEach(async ({ page }) => {
    expect(pageErrors.get(page), 'uncaught application errors').toEqual([]);
});

test('each window owns its selector and independent Back/Forward history', async ({
    page,
}) => {
    await openSplit(page);
    await expectPane(page, 'A', '/dashboard');
    for (const window of ['A', 'B'] as const) {
        await expect(back(page, window)).toBeDisabled();
        await expect(forward(page, window)).toBeDisabled();
    }

    await selectPage(page, 'A', 'Users');
    await expectPane(page, 'A', '/admin/users');
    await expectPane(page, 'B', '/dashboard');
    await expect(back(page, 'B')).toBeDisabled();
    await selectPage(page, 'B', 'Groups');
    await expectPane(page, 'B', '/admin/groups');
    await expectPane(page, 'A', '/admin/users');

    // Exercise a real embedded Inertia link, not only parent selector changes.
    const details = frame(page, 'A')
        .getByRole('link', { name: 'Details', exact: true })
        .first();
    await expect(details).toBeVisible();
    const detailHref = await details.getAttribute('href');
    expect(detailHref).toBeTruthy();
    const detailPath = new URL(detailHref!, page.url()).pathname;
    expect(detailPath).toMatch(/^\/admin\/users\/\d+$/);
    await details.click();
    await expectPane(page, 'A', detailPath!);
    await expectSelector(page, 'A', detailPath!);
    await selectPage(page, 'B', 'Permissions');
    await expectPane(page, 'B', '/admin/permissions');
    await expectPane(page, 'A', detailPath!);

    await back(page, 'A').click();
    await expectPane(page, 'A', '/admin/users');
    await expectPane(page, 'B', '/admin/permissions');
    await expect(forward(page, 'B')).toBeDisabled();
    await back(page, 'B').click();
    await expectPane(page, 'B', '/admin/groups');
    await expectPane(page, 'A', '/admin/users');
    await expect(forward(page, 'A')).toBeEnabled();
    await expect(forward(page, 'B')).toBeEnabled();

    await forward(page, 'A').click();
    await expectPane(page, 'A', detailPath!);
    await expectPane(page, 'B', '/admin/groups');
    await expect(forward(page, 'B')).toBeEnabled();
    await forward(page, 'B').click();
    await expectPane(page, 'B', '/admin/permissions');
    await expectPane(page, 'A', detailPath!);
    for (const window of ['A', 'B'] as const) {
        await expect(forward(page, window)).toBeDisabled();
    }
    await expect(page).toHaveURL(/\/dashboard$/);
});

for (const window of ['A', 'B'] as const) {
    test(`new navigation after Back clears only Window ${window}'s forward branch`, async ({
        page,
    }) => {
        const sibling: WindowName = window === 'A' ? 'B' : 'A';
        await openSplit(page);
        for (const target of [window, sibling]) {
            await selectPage(page, target, 'Users');
            await expectPane(page, target, '/admin/users');
            await selectPage(page, target, 'Groups');
            await expectPane(page, target, '/admin/groups');
            await back(page, target).click();
            await expectPane(page, target, '/admin/users');
            await expect(forward(page, target)).toBeEnabled();
        }

        await selectPage(page, window, 'Permissions');
        await expectPane(page, window, '/admin/permissions');
        await expect(forward(page, window)).toBeDisabled();
        await expectPane(page, sibling, '/admin/users');
        await expectSelector(page, sibling, 'Users');
        await expect(forward(page, sibling)).toBeEnabled();
        await forward(page, sibling).click();
        await expectPane(page, sibling, '/admin/groups');
        await expectPane(page, window, '/admin/permissions');

        await back(page, window).click();
        await expectPane(page, window, '/admin/users');
        await back(page, window).click();
        await expectPane(page, window, '/dashboard');
        await expect(back(page, window)).toBeDisabled();
        await forward(page, window).click();
        await expectPane(page, window, '/admin/users');
        await forward(page, window).click();
        await expectPane(page, window, '/admin/permissions');
        await expect(forward(page, window)).toBeDisabled();
        await expectPane(page, sibling, '/admin/groups');
        await expect(page).toHaveURL(/\/dashboard$/);
    });
}

test('Back commits the rendered page and cursor when Inertia returns validation errors', async ({
    page,
}) => {
    await openSplit(page);
    await selectPage(page, 'A', 'Users');
    await expectPane(page, 'A', '/admin/users');
    await selectPage(page, 'A', 'Groups');
    await expectPane(page, 'A', '/admin/groups');
    await page.route('**/admin/users', async (route) => {
        const response = await route.fetch();
        if (!route.request().headers()['x-inertia'])
            return route.fulfill({ response });
        const payload = await response.json();
        payload.props.errors = { search: 'Example validation error' };
        await route.fulfill({ response, json: payload });
    });
    await back(page, 'A').click();
    await expect(
        frame(page, 'A').getByRole('heading', {
            name: 'Users',
            exact: true,
            level: 1,
        }),
    ).toBeVisible();
    await expectPane(page, 'A', '/admin/users');
    await expect(forward(page, 'A')).toBeEnabled();
    await expectPane(page, 'B', '/dashboard');
    await forward(page, 'A').click();
    await expectPane(page, 'A', '/admin/groups');
});

test('opening and closing the active window preserves the complete initial query URL', async ({
    page,
}) => {
    const requestedPath =
        '/admin/users?search=catalog%40example.test&sort=email&direction=desc&per_page=10&page=1';
    await page.goto(requestedPath);
    await expect(page.getByPlaceholder('Name or email')).toHaveValue(
        'catalog@example.test',
    );
    const initialUrl = new URL(page.url());
    const path = initialUrl.pathname + initialUrl.search + initialUrl.hash;
    await openSplit(page);
    await expectPane(page, 'A', path);
    await expectSelector(page, 'A', 'Users');
    await expect(back(page, 'A')).toBeDisabled();
    await expect(forward(page, 'A')).toBeDisabled();
    await selectPage(page, 'A', 'Groups');
    await expectPane(page, 'A', '/admin/groups');
    await back(page, 'A').click();
    await expectPane(page, 'A', path);
    await expectSelector(page, 'A', 'Users');
    await expectPane(page, 'B', '/dashboard');
    await forward(page, 'A').click();
    await expectPane(page, 'A', '/admin/groups');
    await back(page, 'A').click();
    await expectPane(page, 'A', path);
    await page.getByRole('button', { name: 'Close split view' }).click();
    await expect(page).toHaveURL(new URL(path, page.url()).href);
    await expect(page.locator('iframe[title^="Window "]')).toHaveCount(0);
    await expect(page.getByPlaceholder('Name or email')).toHaveValue(
        'catalog@example.test',
    );
});

test('reload restores detail and server-filter URLs, and closing follows the active filtered window', async ({
    page,
}) => {
    await openSplit(page);
    await selectPage(page, 'A', 'Users');
    const details = frame(page, 'A')
        .getByRole('link', { name: 'Details', exact: true })
        .first();
    await expect(details).toBeVisible();
    const detailHref = await details.getAttribute('href');
    expect(detailHref).toBeTruthy();
    const detailPath = new URL(detailHref!, page.url()).pathname;
    expect(detailPath).toMatch(/^\/admin\/users\/\d+$/);
    await details.click();
    await expectPane(page, 'A', detailPath!);

    await selectPage(page, 'B', 'Users');
    const search = frame(page, 'B').getByPlaceholder('Name or email');
    await expect(search).toBeVisible();
    await search.fill('catalog@example.test');
    // Users performs a real router.get with replace:true and multiple filters.
    await expect
        .poll(() =>
            page.locator('iframe[title^="Window B:"]').evaluate((node) => {
                const url = (node as HTMLIFrameElement).contentWindow?.location;
                return url
                    ? new URLSearchParams(url.search).get('search')
                    : null;
            }),
        )
        .toBe('catalog@example.test');
    const filteredPath = await page
        .locator('iframe[title^="Window B:"]')
        .evaluate((node) => {
            const url = (node as HTMLIFrameElement).contentWindow!.location;
            return url.pathname + url.search;
        });
    const query = new URL(filteredPath, page.url()).searchParams;
    expect(query.get('per_page')).toBeTruthy();
    expect(query.get('sort')).toBeTruthy();
    expect(query.get('direction')).toBeTruthy();
    await expectPane(page, 'B', filteredPath);
    await expectPane(page, 'A', detailPath!);
    await expectSelector(page, 'A', detailPath!);
    await expectSelector(page, 'B', 'Users');
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.reload();
    await expectPane(page, 'A', detailPath!);
    await expectPane(page, 'B', filteredPath);
    await expectSelector(page, 'A', detailPath!);
    await expectSelector(page, 'B', 'Users');
    await expect(search).toHaveValue('catalog@example.test');
    await expect(
        page.locator('section[aria-label="Window B"]'),
    ).toHaveAttribute('aria-current', 'true');
    await page.getByRole('button', { name: 'Close split view' }).click();
    await expect(page).toHaveURL(new URL(filteredPath, page.url()).href);
    await expect(page.locator('iframe[title^="Window "]')).toHaveCount(0);
    await expect(page.getByPlaceholder('Name or email')).toHaveValue(
        'catalog@example.test',
    );
});
