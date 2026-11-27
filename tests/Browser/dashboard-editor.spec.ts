import { expect, test } from '@playwright/test';

test('dashboard changes persist and cancelled edits are discarded', async ({
    page,
}) => {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);

    await page.getByRole('button', { name: 'Edit dashboard' }).click();
    await page.getByRole('button', { name: 'Move Administration up' }).click();
    await page.getByRole('button', { name: 'Remove Your account' }).click();
    await page.getByRole('button', { name: 'Save dashboard' }).click();
    await expect(
        page.getByRole('button', { name: 'Edit dashboard' }),
    ).toBeVisible();
    await page.reload();
    await expect(
        page.getByRole('link', { name: 'Open administration' }),
    ).toBeVisible();
    await expect(
        page.getByRole('link', { name: 'Open profile settings' }),
    ).toHaveCount(0);

    await page.getByRole('button', { name: 'Edit dashboard' }).click();
    await page.getByRole('button', { name: 'Add Your account' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(
        page.getByRole('link', { name: 'Open profile settings' }),
    ).toHaveCount(0);
});
