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

async function imageFile(page: Page) {
    const data = await page.evaluate(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 120;
        canvas.height = 80;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = 'red';
        ctx.fillRect(0, 0, 120, 80);
        return canvas.toDataURL('image/png').split(',')[1];
    });
    return {
        name: 'source.png',
        mimeType: 'image/png',
        buffer: Buffer.from(data, 'base64'),
    };
}

test('edited avatar is uploaded and persists after reload', async ({
    page,
}) => {
    await login(page);
    await page.goto('/settings/profile');
    await page.getByRole('button', { name: 'Upload image' }).click();
    const dialog = page.getByRole('dialog', { name: 'Profile image' });
    await dialog
        .locator('input[type=file]')
        .setInputFiles(await imageFile(page));
    await dialog.getByRole('button', { name: 'Rotate 90°' }).click();
    await dialog.getByRole('button', { name: 'Use this image' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Remove image' }),
    ).toBeVisible();
    await page.reload();
    await expect(
        page.getByRole('button', { name: 'Remove image' }),
    ).toBeVisible();
    await expect(
        page.locator('section[aria-label="Profile image"] img'),
    ).toBeVisible();
});

test('edited branding images persist after submitting and reloading', async ({
    page,
}) => {
    await login(page);
    await page.goto('/admin/configuration');
    await page.getByLabel('Application name').fill('Browser saved configuration');
    await page.getByRole('button', { name: 'Edit logo' }).click();
    const dialog = page.getByRole('dialog', { name: 'Edit logo' });
    await dialog
        .locator('input[type=file]')
        .setInputFiles(await imageFile(page));
    await dialog.getByRole('button', { name: 'Use this image' }).click();
    await expect(dialog).toHaveCount(0);
    await page
        .getByRole('button', { name: 'Edit authentication panel image' })
        .click();
    const panel = page.getByRole('dialog', {
        name: 'Edit authentication panel image',
    });
    await panel
        .locator('input[type=file]')
        .setInputFiles(await imageFile(page));
    await panel.getByRole('button', { name: 'Use this image' }).click();
    await expect(panel).toHaveCount(0);
    const response = page.waitForResponse(
        (response) =>
            response.url().includes('/admin/configuration/general') &&
            response.request().method() === 'PUT',
    );
    await page.locator('#configuration-form').getByRole('button', { name: 'Save changes' }).click();
    const confirmation = page.getByRole('alertdialog');
    await expect(confirmation).toContainText('Save configuration changes?');
    await confirmation.getByRole('button', { name: 'Save changes' }).click();
    expect((await response).status()).toBeLessThan(400);
    await page.reload();
    await expect(page.getByLabel('Application name')).toHaveValue('Browser saved configuration');
    await expect(page.getByAltText('Preview of Logo').first()).toBeVisible();
    await expect(
        page.getByAltText('Preview of Authentication panel image').first(),
    ).toBeVisible();
    await expect(page.getByText('Currently saved').first()).toBeVisible();
});
