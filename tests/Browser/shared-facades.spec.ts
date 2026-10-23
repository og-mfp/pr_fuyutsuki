import { expect, test, type Page } from '@playwright/test';

async function login(page: Page) {
    await page.goto('/login');
    await page.getByLabel('Email address').fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
}

test.beforeEach(async ({ page }) => login(page));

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
    await expect(page.getByRole('textbox', { name: 'Event' })).toBeVisible();
});
