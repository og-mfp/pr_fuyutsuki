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

async function detailUrl(page: Page) {
    await page.goto('/admin/users');
    const link = page
        .getByRole('link', { name: 'Details', exact: true })
        .first();
    await expect(link).toBeVisible();
    return (await link.getAttribute('href'))!;
}

async function noHorizontalOverflow(page: Page) {
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBe(true);
}

test.beforeEach(async ({ page }) => login(page));

test('user dates follow the viewer localization settings', async ({ page }) => {
    const url = await detailUrl(page);
    const auth = await page.evaluate(
        () => window.history.state.page.props.auth,
    );
    auth.user.localization.date_format = 'd/m/Y';
    auth.user.localization.timezone = 'Asia/Jakarta';
    await page.route('**/admin/users/*', async (route) => {
        const response = await route.fetch();
        if (!route.request().headers()['x-inertia'])
            return route.fulfill({ response });
        const data = await response.json();
        if (data.props.user) {
            data.props.user.date_of_birth = '1990-05-12T00:00:00.000000Z';
            data.props.user.created_at = '2026-01-02T23:30:00.000000Z';
            data.props.auth = auth;
        }
        await route.fulfill({ response, json: data });
    });
    await page.goto(url);
    await expect(page.getByRole('region', { name: 'Profile' })).toContainText(
        '12/05/1990',
    );
    await expect(page.getByRole('region', { name: 'Account' })).toContainText(
        '03/01/2026',
    );
});

test('user detail has distinct accessible cards and a single native back link', async ({
    page,
}) => {
    await page.goto(await detailUrl(page));
    const account = page.getByRole('region', { name: 'Account', exact: true });
    await expect(account).toBeVisible();
    await expect(account.getByText('Active', { exact: true })).toBeVisible();
    await expect(account.getByText('Verified', { exact: true })).toBeVisible();
    await expect(
        page.getByRole('region', { name: 'Profile', exact: true }),
    ).toBeVisible();
    await expect(
        page.getByRole('region', { name: 'Groups and roles', exact: true }),
    ).toBeVisible();
    const permissions = page.getByRole('list', {
        name: 'Effective permissions',
        exact: true,
    });
    await expect(permissions.getByRole('listitem').first()).toBeVisible();
    const back = page.getByRole('link', { name: 'Back to users', exact: true });
    await expect(back.locator('button, a')).toHaveCount(0);
    await back.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/admin\/users$/);
});

test('deferred details keep navigation and announce loading without showing false empty states', async ({
    page,
}) => {
    const url = await detailUrl(page);
    let release!: () => void;
    const blocked = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route('**/admin/users/*', async (route) => {
        if (route.request().headers()['x-inertia-partial-data']) await blocked;
        await route.continue();
    });
    try {
        await page.goto(url);
        await expect(
            page.getByRole('link', { name: 'Back to users' }),
        ).toBeVisible();
        await expect(page.getByRole('status')).toContainText(
            'Loading user details',
        );
        await expect(
            page.getByText('No groups assigned.', { exact: true }),
        ).toHaveCount(0);
    } finally {
        release();
    }
    await expect(
        page.getByRole('region', { name: 'Account', exact: true }),
    ).toBeVisible();
});

test('long values wrap on mobile and missing assignments have explicit empty states', async ({
    page,
}) => {
    const url = await detailUrl(page);
    const longValue = 'LongUnbrokenValue'.repeat(24);
    let empty = false;
    await page.route('**/admin/users/*', async (route) => {
        const response = await route.fetch();
        if (!route.request().headers()['x-inertia']) {
            await route.fulfill({ response });
            return;
        }
        const data = await response.json();
        if (data.props.user) {
            Object.assign(data.props.user, {
                name: longValue,
                email: `${longValue}@example.test`,
                full_name: longValue,
                primary_phone: longValue,
                date_of_birth: null,
                secondary_phone: null,
                frozen_at: '2026-01-01',
                email_verified_at: null,
            });
        }
        if (data.props.groups)
            data.props.groups = empty
                ? []
                : [
                      {
                          id: 9001,
                          name: longValue,
                          slug: longValue,
                          roles: [
                              {
                                  id: 9002,
                                  name: longValue,
                                  slug: longValue,
                                  permissions: [
                                      {
                                          id: 9003,
                                          name: longValue,
                                          slug: longValue,
                                      },
                                  ],
                              },
                              {
                                  id: 9004,
                                  name: 'Empty role',
                                  slug: 'empty-role',
                                  permissions: [],
                              },
                          ],
                      },
                      {
                          id: 9005,
                          name: 'Empty group',
                          slug: 'empty-group',
                          roles: [],
                      },
                  ];
        if (data.props.permissionSlugs)
            data.props.permissionSlugs = empty ? [] : [longValue];
        await route.fulfill({ response, json: data });
    });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(url);
    await expect(
        page
            .getByRole('region', { name: 'Account', exact: true })
            .getByText('Frozen', { exact: true }),
    ).toBeVisible();
    await expect(page.getByText('Unverified', { exact: true })).toBeVisible();
    await expect(
        page
            .getByRole('list', { name: 'Effective permissions', exact: true })
            .getByRole('listitem'),
    ).toHaveCount(1);
    await expect(
        page.getByText('No permissions assigned to this role.'),
    ).toBeVisible();
    await expect(
        page.getByText('No roles assigned to this group.'),
    ).toBeVisible();
    await noHorizontalOverflow(page);
    empty = true;
    await page.reload();
    await expect(
        page.getByText('No groups assigned.', { exact: true }),
    ).toBeVisible();
    await expect(
        page.getByText('No effective permissions.', { exact: true }),
    ).toBeVisible();
    await expect(
        page
            .getByRole('region', { name: 'Profile', exact: true })
            .getByText('Not provided', { exact: true })
            .first(),
    ).toBeVisible();
    await noHorizontalOverflow(page);
});
