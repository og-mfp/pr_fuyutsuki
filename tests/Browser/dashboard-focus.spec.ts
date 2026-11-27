import { expect, test } from '@playwright/test';

test('dashboard editing preserves focus across removed controls', async ({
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
    await expect(
        page.getByRole('button', { name: 'Save dashboard' }),
    ).toBeFocused();
    if (await page.getByRole('button', { name: 'Add Your account' }).count()) {
        await page.getByRole('button', { name: 'Add Your account' }).click();
    }
    await page.getByRole('button', { name: 'Remove Your account' }).click();
    await expect(
        page.getByRole('button', { name: 'Add Your account' }),
    ).toBeFocused();
    await page.getByRole('button', { name: 'Add Your account' }).click();
    await expect(
        page.getByRole('button', { name: 'Remove Your account' }),
    ).toBeFocused();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(
        page.getByRole('button', { name: 'Edit dashboard' }),
    ).toBeFocused();
    await page.getByRole('button', { name: 'Edit dashboard' }).click();
    await page.getByRole('button', { name: 'Save dashboard' }).click();
    await expect(
        page.getByRole('button', { name: 'Edit dashboard' }),
    ).toBeFocused();
});
