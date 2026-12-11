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

test('untrusted restored window URLs fall back to local pages', async ({
    page,
}) => {
    await login(page);
    for (const path of [
        'https://example.invalid/',
        '//example.invalid/',
        '/\\example.invalid/',
    ]) {
        await page.evaluate(
            (path) =>
                localStorage.setItem(
                    'fuyutsuki.workspace-split',
                    JSON.stringify({
                        enabled: true,
                        activePane: 0,
                        panes: [path, '/dashboard'],
                        order: [0, 1],
                    }),
                ),
            path,
        );
        await page.reload();
        await expect(
            page.frameLocator('#workspace-pane-0').getByText(/Welcome,/),
        ).toBeVisible();
        expect(
            await page
                .locator('#workspace-pane-0')
                .evaluate(
                    (frame) =>
                        (frame as HTMLIFrameElement).contentWindow?.location
                            .origin,
                ),
        ).toBe('http://127.0.0.1:8765');
        await expect
            .poll(() =>
                page.evaluate(
                    () =>
                        JSON.parse(
                            localStorage.getItem('fuyutsuki.workspace-split')!,
                        ).panes[0],
                ),
            )
            .toBe('/dashboard');
    }
});

test('embedded windows show their own notifications and authorization errors', async ({
    page,
}) => {
    await login(page);
    await page.goto('/admin/ui/sonner');
    await page.getByRole('button', { name: 'Open split view' }).click();
    const frame = page.frameLocator('#workspace-pane-0');
    await frame.getByRole('button', { name: 'Success', exact: true }).click();
    await expect(
        frame.getByText('Changes saved', { exact: true }),
    ).toBeVisible();
    await expect(page.getByText('Changes saved', { exact: true })).toHaveCount(
        0,
    );
    const allowed = await frame.locator('body').evaluate(() =>
        document.dispatchEvent(
            new CustomEvent('inertia:httpException', {
                cancelable: true,
                detail: { response: { status: 403 } },
            }),
        ),
    );
    expect(allowed).toBe(false);
    await expect(
        frame.getByText('You are not authorized to perform this action.', {
            exact: true,
        }),
    ).toBeVisible();
});

test('forged navigation reports cannot change a sibling window or its persisted URL', async ({
    page,
}) => {
    await login(page);
    await page.getByRole('button', { name: 'Open split view' }).click();
    await expect(
        page.frameLocator('#workspace-pane-0').getByText(/Welcome,/),
    ).toBeVisible();
    await expect(
        page.frameLocator('#workspace-pane-1').getByText(/Welcome,/),
    ).toBeVisible();
    await page.evaluate(() => {
        const a = (
            document.getElementById('workspace-pane-0') as HTMLIFrameElement
        ).contentWindow;
        const b = (
            document.getElementById('workspace-pane-1') as HTMLIFrameElement
        ).contentWindow;
        const data = {
            type: 'workspace-pane-navigation',
            pane: 'workspace-pane-0',
            path: '/admin/users',
            title: 'Forged page',
            canGoBack: true,
            canGoForward: true,
        };
        for (const [origin, source] of [
            [location.origin, window],
            ['https://example.invalid', a],
            [location.origin, b],
        ] as const) {
            window.dispatchEvent(
                new MessageEvent('message', { origin, source, data }),
            );
        }
    });
    await expect(
        page.locator('section[aria-label="Window A"] > header'),
    ).not.toContainText('Forged page');
    await expect(
        page.getByRole('button', { name: 'Back in Window A', exact: true }),
    ).toBeDisabled();
    expect(
        await page.evaluate(
            () =>
                JSON.parse(localStorage.getItem('fuyutsuki.workspace-split')!)
                    .panes,
        ),
    ).toEqual(['/dashboard', '/dashboard']);
});
