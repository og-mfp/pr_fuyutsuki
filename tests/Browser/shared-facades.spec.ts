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

test('users group filter can return to all groups', async ({ page }) => {
    await page.goto('/admin/users');
    await page.getByRole('button', { name: 'Filters', exact: true }).click();
    await page.getByLabel('Group', { exact: true }).click();
    await page
        .getByRole('option')
        .filter({ hasNotText: 'All groups' })
        .first()
        .click();
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page).toHaveURL(/group_id=/);
    await page.getByRole('button', { name: 'Filters, 1 active' }).click();
    await page.getByLabel('Group', { exact: true }).click();
    await page.getByRole('option', { name: 'All groups' }).click();
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page).not.toHaveURL(/group_id=/);
});

test('group actions open their confirmation dialogs', async ({ page }) => {
    await page.goto('/admin/groups');
    await page.getByRole('button', { name: 'Create group' }).click();
    await page.getByLabel('Name', { exact: true }).fill('Actions test');
    await page.getByLabel('Slug', { exact: true }).fill('actions-test');
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    const row = page.getByRole('row').filter({ hasText: 'actions-test' });
    await row.getByRole('button', { name: 'Actions' }).click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    await expect(page.getByRole('dialog')).toContainText('Edit Actions test');
    await page.keyboard.press('Escape');
    await row.getByRole('button', { name: 'Actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByRole('dialog')).toContainText(
        'Delete Actions test?',
    );
});

test('security settings render before action-specific security confirmation', async ({
    page,
}) => {
    await page.goto('/settings/profile');
    await page.getByRole('link', { name: 'Security' }).click();
    await expect(
        page.getByRole('heading', { name: 'Update password' }),
    ).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Unlock security settings' }),
    ).toHaveCount(0);
});

test('admin authorization failures show a Sonner error toast', async ({
    page,
}) => {
    const allowed = await page.evaluate(() =>
        document.dispatchEvent(
            new CustomEvent('inertia:httpException', {
                cancelable: true,
                detail: { response: { status: 403 } },
            }),
        ),
    );

    expect(allowed).toBe(false);
    await expect(
        page.getByText('You are not authorized to perform this action.'),
    ).toBeVisible();
});

test('unfreeze requires confirmation and stays open when RBAC denies it', async ({
    page,
}) => {
    const email = `unfreeze-${Date.now()}@example.test`;
    await page.goto('/admin/users');
    await page.getByRole('button', { name: 'Create user' }).click();
    await page.getByLabel('Name', { exact: true }).fill('Unfreeze test');
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page
        .getByLabel('Password', { exact: true })
        .fill('test-password-123');
    await page
        .getByLabel('Confirm password', { exact: true })
        .fill('test-password-123');
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    const row = page.getByRole('row').filter({ hasText: email });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Actions' }).click();
    await page.getByRole('menuitem', { name: 'Freeze' }).click();
    await page.getByRole('button', { name: 'Freeze account' }).click();
    await expect(page.getByText('Account frozen.')).toBeVisible();

    await row.getByRole('button', { name: 'Actions' }).click();
    await page.getByRole('menuitem', { name: 'Unfreeze' }).click();
    await expect(
        page.getByRole('heading', { name: 'Unfreeze Unfreeze test?' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(row.getByText('Frozen')).toBeVisible();

    await row.getByRole('button', { name: 'Actions' }).click();
    await page.getByRole('menuitem', { name: 'Unfreeze' }).click();
    await page.route('**/admin/users/*/freeze**', (route) =>
        route.fulfill({
            status: 403,
            contentType: 'text/html',
            body: 'Forbidden',
        }),
    );
    await page.getByRole('button', { name: 'Unfreeze account' }).click();
    await expect(
        page.getByText('You are not authorized to perform this action.'),
    ).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Unfreeze Unfreeze test?' }),
    ).toBeVisible();
});

test('accordion supports controlled single, default multiple, disabled items and rich content', async ({
    page,
}) => {
    await page.goto('/admin/ui/shared-accordion');
    const single = page.getByText('Controlled single selection').locator('..');
    await single.getByRole('button', { name: 'General settings' }).click();
    await expect(single.getByRole('status')).toHaveText('Selected: general');
    await single.getByRole('button', { name: 'Security' }).focus();
    await page.keyboard.press('Enter');
    await expect(single.getByRole('status')).toHaveText('Selected: security');
    await expect(
        single.getByRole('button', { name: 'Unavailable' }),
    ).toBeDisabled();
    const multiple = page
        .getByText('Default multiple selection and rich content')
        .locator('..');
    await expect(multiple.getByText('General settings:')).toBeVisible();
    await multiple.getByRole('button', { name: 'Security' }).click();
    await expect(multiple.getByText('Security:')).toBeVisible();
    await expect(multiple.getByText('General settings:')).toBeVisible();
});

test('confirmation cancels and prevents duplicate asynchronous actions', async ({
    page,
}) => {
    await page.goto('/admin/ui/shared-confirm-dialog');
    await page.getByRole('button', { name: 'Open confirmation' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('p[role="status"]')).toHaveText(
        'Confirmations: 0',
    );
    await page.getByRole('button', { name: 'Open confirmation' }).click();
    await page.getByRole('button', { name: 'Delete' }).dblclick();
    await expect(page.getByRole('button', { name: 'Delete' })).toBeDisabled();
    await expect(page.locator('p[role="status"]')).toHaveText(
        'Confirmations: 1',
    );
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
});

test('form field links validation and submits native form data; migrated pages render', async ({
    page,
}) => {
    await page.goto('/admin/ui/shared-form-field');
    const input = page.getByRole('textbox', { name: 'Email address' });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    const errorId = await page
        .getByText('Example validation error')
        .getAttribute('id');
    expect(await input.getAttribute('aria-describedby')).toContain(errorId);
    await input.fill('person@example.test');
    await page.getByRole('button', { name: 'Submit example' }).click();
    await expect(page.getByRole('status')).toHaveText(
        'Submitted: person@example.test',
    );
    await page.goto('/settings/profile');
    await expect(
        page.getByRole('textbox', { name: 'Email address' }),
    ).toBeVisible();
    await expect(page.getByText('Email address is verified.')).toBeVisible();
    await page.goto('/admin/groups');
    await expect(
        page.getByRole('heading', { name: 'Groups', level: 1 }),
    ).toBeVisible();
    await page.goto('/admin/users');
    await expect(
        page.getByRole('heading', { name: 'Users', level: 1 }),
    ).toBeVisible();
    await expect(
        page.locator('table [data-slot="badge"]').first(),
    ).toBeVisible();
    await page.goto('/admin/permissions');
    await expect(
        page.getByRole('heading', { name: 'Permission catalog', level: 1 }),
    ).toBeVisible();
    await expect(
        page.locator('table [data-slot="badge"]').first(),
    ).toBeVisible();
    await page.goto('/admin/activity-logs');
    await page.getByRole('button', { name: 'Filters', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Event' })).toBeVisible();
});
