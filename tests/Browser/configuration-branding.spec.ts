import { expect, test } from '@playwright/test';

test('branding editor stages a logo while preserving raw favicon uploads', async ({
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
    await page.goto('/admin/configuration');
    const panelMode = page.getByRole('combobox', {
        name: 'Authentication panel',
        exact: true,
    });
    await expect(page.getByLabel('Authentication panel color')).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Edit authentication panel image' }),
    ).toBeHidden();
    await panelMode.click();
    await page.getByRole('option', { name: 'Image', exact: true }).click();
    await expect(page.getByLabel('Authentication panel color')).toBeHidden();
    await expect(
        page.getByRole('button', { name: 'Edit authentication panel image' }),
    ).toBeHidden();
    const dialog = page.getByRole('dialog', { name: 'Edit logo' });
    const image = await page.evaluate(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 100;
        canvas.getContext('2d')!.fillRect(0, 0, 100, 100);
        return canvas.toDataURL('image/png').split(',')[1];
    });
    await page.locator('#logo').setInputFiles({
        name: 'source.png',
        mimeType: 'image/png',
        buffer: Buffer.from(image, 'base64'),
    });
    await dialog.getByRole('button', { name: 'Use this image' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText('Selected for upload')).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Change logo' }),
    ).toBeVisible();
    const stagedLogo = await page
        .locator('#logo')
        .evaluate((input: HTMLInputElement) => input.files?.[0].name);
    await page.getByRole('button', { name: 'Change logo' }).click();
    await page.locator('#logo').dispatchEvent('cancel');
    await expect
        .poll(() =>
            page
                .locator('#logo')
                .evaluate((input: HTMLInputElement) => input.files?.[0].name),
        )
        .toBe(stagedLogo);
    await page.locator('#favicon').setInputFiles({
        name: 'favicon.ico',
        mimeType: 'image/x-icon',
        buffer: Buffer.from('icon'),
    });
    const files = await page
        .locator('#configuration-form')
        .evaluate((form: HTMLFormElement) => {
            const data = new FormData(form);
            return ['logo', 'favicon'].map((key) => {
                const file = data.get(key) as File;
                return { name: file.name, type: file.type, size: file.size };
            });
        });
    expect(files[0].type).toBe('image/png');
    expect(files[0].size).toBeGreaterThan(0);
    expect(files[1].name).toBe('favicon.ico');

    await page.locator('#login_panel_image').setInputFiles({
        name: 'original.png',
        mimeType: 'image/png',
        buffer: Buffer.from(image, 'base64'),
    });
    await page.keyboard.press('Escape');
    await panelMode.click();
    await page.getByRole('option', { name: 'Abstract', exact: true }).click();
    await expect(
        page.getByRole('combobox', { name: 'Abstract type' }),
    ).toBeVisible();
    await expect(
        page.getByRole('combobox', { name: 'Abstract type' }),
    ).toContainText('Threads');
    await expect(page.getByLabel('Authentication panel color')).toBeHidden();
    await expect(
        page.getByRole('button', { name: 'Edit authentication panel image' }),
    ).toBeHidden();
    await panelMode.click();
    await page.getByRole('option', { name: 'Image', exact: true }).click();
    expect(
        await page
            .locator('#login_panel_image')
            .evaluate((input: HTMLInputElement) => input.files?.[0].name),
    ).toBe('original.png');
    await page
        .getByRole('button', { name: 'Edit authentication panel image' })
        .click();
    const panelEditor = page.getByRole('dialog', {
        name: 'Edit authentication panel image',
    });
    await expect(panelEditor.locator('input[type=file]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(panelEditor).toHaveCount(0);
    expect(
        await page
            .locator('#login_panel_image')
            .evaluate((input: HTMLInputElement) => input.files?.[0].name),
    ).toBe('original.png');
    await page
        .getByRole('button', { name: 'Edit authentication panel image' })
        .click();
    await panelEditor.getByRole('button', { name: 'Use this image' }).click();
    await expect(panelEditor).toHaveCount(0);
    expect(
        await page
            .locator('#login_panel_image')
            .evaluate((input: HTMLInputElement) => input.files?.[0].name),
    ).toBe('login_panel_image.png');
    await page
        .getByRole('button', { name: 'Remove authentication panel image' })
        .click();
    expect(
        await page
            .locator('#login_panel_image')
            .evaluate((input: HTMLInputElement) => input.files?.length),
    ).toBe(0);
});
