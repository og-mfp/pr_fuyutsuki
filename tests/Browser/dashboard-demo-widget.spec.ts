import { expect, test } from '@playwright/test';

test('demo widget can be added and shows sample data after reload', async ({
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
    await page.getByRole('button', { name: 'Edit dashboard' }).click();
    const add = page.getByRole('button', { name: 'Add Demo overview' });
    if (await add.count()) {
        await add.click();
        await expect(
            page.getByText('Save the dashboard to load the sample data.'),
        ).toBeVisible();
    }
    await page.getByRole('button', { name: 'Save dashboard' }).click();
    await expect(
        page.getByRole('button', { name: 'Edit dashboard' }),
    ).toBeVisible();
    await page.reload();
    await expect(
        page.getByText('Sample values only, not real business information.'),
    ).toBeVisible();
    await expect(
        page.locator('dl').filter({ hasText: 'Completed' }),
    ).toContainText('8');
    await expect(
        page.locator('dl').filter({ hasText: 'Pending' }),
    ).toContainText('3');
});
