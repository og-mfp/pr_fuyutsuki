import { expect, test, type Page } from '@playwright/test';

async function open(page: Page) {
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
    await page.getByRole('button', { name: 'Open split view' }).click();
    for (const index of [0, 1]) {
        await expect(
            page.frameLocator(`#workspace-pane-${index}`).getByText(/Welcome,/),
        ).toBeVisible();
    }
}

async function usersInA(page: Page) {
    await page.getByRole('combobox', { name: 'Window A', exact: true }).click();
    await page.getByPlaceholder('Search pages').fill('Users');
    await page.getByRole('option', { name: 'Users', exact: true }).click();
    await expect(
        page
            .frameLocator('#workspace-pane-0')
            .getByRole('heading', { name: 'Users', exact: true, level: 1 }),
    ).toBeVisible();
}

test('swapping windows preserves iframe documents and their navigation history', async ({
    page,
}) => {
    await open(page);
    await usersInA(page);
    const a = page.frameLocator('#workspace-pane-0');
    const b = page.frameLocator('#workspace-pane-1');
    await a.locator('body').evaluate((body) => {
        body.dataset.workspaceProbe = 'window-a';
    });
    await b.locator('body').evaluate((body) => {
        body.dataset.workspaceProbe = 'window-b';
    });
    await expect(
        page.getByRole('button', { name: 'Back in Window A', exact: true }),
    ).toBeEnabled();
    await page
        .getByRole('button', { name: 'Move Window A to the other position' })
        .click();
    const boxes = await Promise.all(
        ['A', 'B'].map((name) =>
            page.locator(`section[aria-label="Window ${name}"]`).boundingBox(),
        ),
    );
    expect(boxes[1]!.x).toBeLessThan(boxes[0]!.x);
    await expect(a.locator('body')).toHaveAttribute(
        'data-workspace-probe',
        'window-a',
    );
    await expect(b.locator('body')).toHaveAttribute(
        'data-workspace-probe',
        'window-b',
    );
    await page
        .getByRole('button', { name: 'Back in Window A', exact: true })
        .click();
    await expect(a.getByText(/Welcome,/)).toBeVisible();
    await expect(b.locator('body')).toHaveAttribute(
        'data-workspace-probe',
        'window-b',
    );
    await expect(
        page.getByRole('button', { name: 'Forward in Window A', exact: true }),
    ).toBeEnabled();
});

test('mobile sidebar navigation works while split is suspended and windows resume their current links', async ({
    page,
}) => {
    await open(page);
    await usersInA(page);
    const a = page.frameLocator('#workspace-pane-0');
    const detail = a
        .getByRole('link', { name: 'Details', exact: true })
        .first();
    await detail.click();
    await expect(
        a.getByRole('region', { name: 'Account', exact: true }),
    ).toBeVisible();
    const path = await page
        .locator('#workspace-pane-0')
        .evaluate(
            (frame) =>
                (frame as HTMLIFrameElement).contentWindow!.location.pathname,
        );
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('#workspace-pane-0')).toHaveCount(0);
    await page
        .getByRole('button', { name: 'Toggle Sidebar', exact: true })
        .click();
    await page.getByRole('button', { name: 'RBAC', exact: true }).click();
    await page.getByRole('link', { name: 'Groups', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/groups$/);
    await expect(
        page.getByRole('heading', { name: 'Groups', exact: true, level: 1 }),
    ).toBeVisible();
    await page.setViewportSize({ width: 1440, height: 1000 });
    await expect(
        a.getByRole('region', { name: 'Account', exact: true }),
    ).toBeVisible();
    expect(
        await page
            .locator('#workspace-pane-0')
            .evaluate(
                (frame) =>
                    (frame as HTMLIFrameElement).contentWindow!.location
                        .pathname,
            ),
    ).toBe(path);
    await expect(
        page.frameLocator('#workspace-pane-1').getByText(/Welcome,/),
    ).toBeVisible();
});

test('fragment navigation belongs to the addressed window and survives restoring the workspace', async ({
    page,
}) => {
    await open(page);
    await page
        .frameLocator('#workspace-pane-0')
        .locator('body')
        .evaluate(() => {
            location.hash = 'window-position';
        });
    await expect
        .poll(() =>
            page.evaluate(
                () =>
                    JSON.parse(localStorage.getItem('fuyutsuki.workspace-split')!)
                        .panes[0],
            ),
        )
        .toBe('/dashboard#window-position');
    await expect(
        page.getByRole('button', { name: 'Back in Window A', exact: true }),
    ).toBeEnabled();
    await expect(
        page.getByRole('button', { name: 'Back in Window B', exact: true }),
    ).toBeDisabled();
    await page.reload();
    await expect(
        page.frameLocator('#workspace-pane-0').getByText(/Welcome,/),
    ).toBeVisible();
    expect(
        await page
            .locator('#workspace-pane-0')
            .evaluate(
                (frame) =>
                    (frame as HTMLIFrameElement).contentWindow!.location.hash,
            ),
    ).toBe('#window-position');
    await page
        .getByRole('button', { name: 'Back in Window A', exact: true })
        .click();
    await expect
        .poll(() =>
            page
                .locator('#workspace-pane-0')
                .evaluate(
                    (frame) =>
                        (frame as HTMLIFrameElement).contentWindow!.location
                            .hash,
                ),
        )
        .toBe('');
    await page
        .getByRole('button', { name: 'Forward in Window A', exact: true })
        .click();
    await expect
        .poll(() =>
            page
                .locator('#workspace-pane-0')
                .evaluate(
                    (frame) =>
                        (frame as HTMLIFrameElement).contentWindow!.location
                            .hash,
                ),
        )
        .toBe('#window-position');
});

test('closing the same route refreshes parent data through Inertia instead of exposing stale content', async ({
    page,
}) => {
    await open(page);
    const visits: string[] = [];
    page.on('request', (request) => {
        if (
            request.frame() === page.mainFrame() &&
            request.headers()['x-inertia'] &&
            new URL(request.url()).pathname === '/dashboard'
        )
            visits.push(request.url());
    });
    await page.getByRole('button', { name: 'Close split view' }).click();
    await expect(page.locator('iframe[title^="Window "]')).toHaveCount(0);
    expect(visits).toHaveLength(1);
    await expect(page.getByText(/Welcome,/)).toBeVisible();
});
