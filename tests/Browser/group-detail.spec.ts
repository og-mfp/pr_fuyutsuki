import { expect, test, type Page } from '@playwright/test';

const permissions = [
    { id: 101, slug: 'users.view', name: 'View users' },
    { id: 102, slug: 'settings.update', name: 'Update settings' },
    ...Array.from({ length: 24 }, (_, i) => ({
        id: 200 + i,
        slug: `reports.read-${i}`,
        name: `Read report ${i}`,
    })),
];

// Override only deferred GET props: real application components, no RBAC/database mutations.
async function openGroup(
    page: Page,
    options: {
        owner?: boolean;
        assign?: boolean;
        members?: boolean;
        empty?: boolean;
    } = {},
) {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
    await page.route('**/admin/groups/1', async (route) => {
        if (route.request().method() !== 'GET') return route.abort();
        const response = await route.fetch();
        if (
            !(response.headers()['content-type'] ?? '').includes(
                'application/json',
            )
        )
            return route.fulfill({ response });
        const data = await response.json();
        data.props.group = {
            id: 1,
            name: 'Review team',
            slug: options.owner ? 'owner' : 'review-team',
            description: 'Reviews and approvals.',
            roles: options.empty
                ? []
                : [
                      {
                          id: 11,
                          name: 'Default',
                          slug: 'default',
                          permissions: [permissions[0], permissions[1]],
                      },
                      {
                          id: 12,
                          name: 'Reviewer',
                          slug: 'reviewer',
                          permissions: [permissions[0]],
                      },
                  ],
            ...(options.members === false
                ? {}
                : { users: [{ id: 42, name: 'Ada Reviewer' }] }),
        };
        data.props.permissions = permissions;
        // Merge shared authentication props from the authenticated page if deferred responses omit them.
        const auth = await page.evaluate(
            () => window.history.state?.page?.props?.auth,
        );
        data.props.auth ??= auth;
        if (data.props.auth)
            data.props.auth.user.permissions =
                options.assign === false
                    ? ['groups.view']
                    : ['groups.view', 'permissions.assign', 'users.view'];
        return route.fulfill({ response, json: data });
    });
    await page.goto('/admin/groups/1');
    await expect(
        page.getByRole('heading', { name: 'Review team', exact: true }),
    ).toBeVisible();
}

test('group overview, named tabs, filtering and back navigation remain usable on mobile', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await openGroup(page);
    await expect(page.locator('[data-slot="card"]').first()).toContainText(
        'Group overview',
    );
    await expect(
        page.getByRole('link', { name: 'Back to groups' }),
    ).toHaveAttribute('href', /\/admin\/groups$/);
    await expect(
        page.getByRole('tablist', { name: 'Group details' }),
    ).toBeVisible();
    await page.getByLabel('Search roles', { exact: true }).fill('missing-role');
    await expect(
        page.getByText('No roles in this group.', { exact: true }),
    ).toBeVisible();
    await page.getByRole('tab', { name: 'Members', exact: true }).click();
    await expect(
        page.getByRole('cell', { name: 'Ada Reviewer', exact: true }),
    ).toBeVisible();
    await page
        .getByLabel('Search members', { exact: true })
        .fill('missing-member');
    await expect(
        page.getByText('No members in this group.', { exact: true }),
    ).toBeVisible();
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBe(true);
    await page.getByRole('link', { name: 'Back to groups' }).click();
    await expect(page).toHaveURL(/\/admin\/groups$/);
});

test('permission dialog preserves restricted assignments and has reachable actions in short viewports', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 480 });
    await openGroup(page);
    const trigger = page.getByRole('button', {
        name: 'Edit permissions for Default',
        exact: true,
    });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAccessibleDescription(/Select the permissions/);
    await expect(
        dialog.getByRole('checkbox', {
            name: 'Update settings (restricted)',
            exact: true,
        }),
    ).toBeDisabled();
    await expect(
        dialog.getByRole('checkbox', {
            name: 'Update settings (restricted)',
            exact: true,
        }),
    ).toBeChecked();
    const form = dialog.locator('form').first();
    const values = await form.evaluate((element) =>
        new FormData(element as HTMLFormElement).getAll('permissions[]'),
    );
    expect(values).toEqual(['101', '102']);
    await expect(form).toHaveAttribute(
        'action',
        /\/admin\/groups\/1\/roles\/11\/permissions$/,
    );
    await expect(
        dialog.getByRole('button', { name: 'Delete role' }),
    ).toHaveCount(0);
    const save = dialog.getByRole('button', {
        name: 'Save role permissions',
        exact: true,
    });
    await save.scrollIntoViewIfNeeded();
    const box = await save.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(480);
    const bounds = await dialog.boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(0);
    expect(bounds!.height).toBeLessThanOrEqual(480);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
});

test('create fields and non-default delete form keep their endpoint contracts', async ({
    page,
}) => {
    await openGroup(page);
    await page.getByRole('button', { name: 'Add role', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAccessibleDescription(/Create a role/);
    await expect(dialog.locator('form')).toHaveAttribute(
        'action',
        /\/admin\/groups\/1\/roles$/,
    );
    await dialog.getByLabel('Name', { exact: true }).fill('Approver');
    await dialog.getByLabel('Slug', { exact: true }).fill('approver');
    await dialog
        .getByLabel('Description', { exact: true })
        .fill('Approves reviews');
    expect(
        await dialog
            .locator('form')
            .evaluate((form) =>
                Object.fromEntries(new FormData(form as HTMLFormElement)),
            ),
    ).toEqual({
        name: 'Approver',
        slug: 'approver',
        description: 'Approves reviews',
    });
    await page.keyboard.press('Escape');
    await page
        .getByRole('button', {
            name: 'Edit permissions for Reviewer',
            exact: true,
        })
        .click();
    await expect(
        dialog.getByRole('button', { name: 'Delete role', exact: true }),
    ).toBeVisible();
    await expect(dialog.locator('form').last()).toHaveAttribute(
        'action',
        /\/admin\/groups\/1\/roles\/12$/,
    );
});

test('role creation, permission updates and deletion persist through the real backend', async ({
    page,
}) => {
    // No route interception: these writes target only the disposable browser fixture.
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
    await page.goto('/admin/groups/1');
    await page.getByRole('button', { name: 'Add role', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog
        .getByLabel('Name', { exact: true })
        .fill('Detail test reviewer');
    await dialog
        .getByLabel('Slug', { exact: true })
        .fill('detail-test-reviewer');
    await dialog
        .getByLabel('Description', { exact: true })
        .fill('Temporary fixture role');
    await dialog
        .getByRole('button', { name: 'Create role', exact: true })
        .click();
    await expect(
        page.getByRole('cell', { name: 'Detail test reviewer', exact: true }),
    ).toBeAttached();
    await page.keyboard.press('Escape');
    await page
        .getByRole('button', {
            name: 'Edit permissions for Detail test reviewer',
            exact: true,
        })
        .click();
    await dialog
        .getByRole('checkbox', { name: 'Users View', exact: true })
        .check();
    const saved = page.waitForResponse(
        (response) =>
            response.request().method() === 'PUT' &&
            /\/roles\/\d+\/permissions$/.test(new URL(response.url()).pathname),
    );
    await dialog
        .getByRole('button', { name: 'Save role permissions', exact: true })
        .click();
    expect((await saved).status()).toBe(303);
    await page.reload();
    await page
        .getByRole('button', {
            name: 'Edit permissions for Detail test reviewer',
            exact: true,
        })
        .click();
    await expect(
        dialog.getByRole('checkbox', { name: 'Users View', exact: true }),
    ).toBeChecked();
    await dialog
        .getByRole('button', { name: 'Delete role', exact: true })
        .click();
    await expect(
        page.getByRole('cell', { name: 'Detail test reviewer', exact: true }),
    ).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(
        page.getByRole('cell', { name: 'Detail test reviewer', exact: true }),
    ).toHaveCount(0);
    expect(errors).toEqual([]);
});

for (const options of [{ owner: true }, { assign: false }]) {
    test(`role mutations are hidden for ${options.owner ? 'owner groups' : 'read-only viewers'}`, async ({
        page,
    }) => {
        await openGroup(page, { ...options, members: false });
        await expect(
            page.getByRole('button', { name: 'Add role', exact: true }),
        ).toHaveCount(0);
        await expect(
            page.getByRole('button', { name: /^Edit permissions for/ }),
        ).toHaveCount(0);
        await expect(
            page.getByRole('tab', { name: 'Members', exact: true }),
        ).toHaveCount(0);
    });
}
