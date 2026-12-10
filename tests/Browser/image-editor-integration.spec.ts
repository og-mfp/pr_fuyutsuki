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

test('general configuration save requires a password', async ({ page }) => {
    await login(page);
    await page.goto('/admin/configuration');
    await page
        .getByLabel('Application name')
        .fill('Password protected configuration');
    await page
        .getByRole('button', { name: 'Save changes', exact: true })
        .click();
    const dialog = page.getByRole('dialog', { name: 'Confirm change' });
    await expect(dialog).toBeVisible();
    await dialog.getByLabel('Current password').fill('catalog-test-password');
    await dialog.getByRole('button', { name: 'Confirm and save' }).click();
    await expect(dialog).toBeHidden();
    await page.reload();
    await expect(page.getByLabel('Application name')).toHaveValue(
        'Password protected configuration',
    );
});

test('sensitive configuration save asks for a password only once', async ({
    page,
}) => {
    await login(page);
    await page.goto('/admin/configuration');
    await page
        .getByRole('button', { name: 'SMTP & Notification', exact: true })
        .click();
    await page.getByLabel('Host', { exact: true }).fill('mail.example.test');
    await page
        .getByRole('button', { name: 'Save changes', exact: true })
        .click();

    const dialog = page.getByRole('dialog', { name: 'Confirm change' });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await dialog.getByLabel('Current password').fill('wrong-password');
    await dialog.getByRole('button', { name: 'Confirm and save' }).click();
    await expect(dialog.getByText('The password is incorrect.')).toBeVisible();
    await dialog.getByLabel('Current password').fill('catalog-test-password');
    await dialog.getByRole('button', { name: 'Confirm and save' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('Unsaved changes')).toBeHidden();
    await page.reload();
    await page
        .getByRole('button', { name: 'SMTP & Notification', exact: true })
        .click();
    await expect(page.getByLabel('Host', { exact: true })).toHaveValue(
        'mail.example.test',
    );
});

test('edited avatar is uploaded and persists after reload', async ({
    page,
}) => {
    await login(page);
    await page.goto('/settings/profile');
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Upload image' }).click();
    await (await chooser).setFiles(await imageFile(page));
    const dialog = page.getByRole('dialog', { name: 'Profile image' });
    await expect(dialog.locator('input[type=file]')).toHaveCount(0);
    await expect(dialog.getByLabel('Aspect ratio')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Zoom in' }).click();
    await dialog.getByRole('button', { name: 'Rotate 90°' }).click();
    await dialog.getByRole('button', { name: 'Use this image' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Remove image' }),
    ).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Change image' }),
    ).toBeVisible();
    await page.reload();
    await expect(
        page.getByRole('button', { name: 'Change image' }),
    ).toBeVisible();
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
    await page
        .getByLabel('Application name')
        .fill('Browser saved configuration');
    await page.locator('#logo').setInputFiles(await imageFile(page));
    const dialog = page.getByRole('dialog', { name: 'Edit logo' });
    await dialog.getByRole('button', { name: 'Use this image' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Edit logo' })).toBeVisible();
    await page.getByRole('button', { name: 'Edit logo' }).click();
    await expect(
        dialog.getByRole('button', { name: 'Rotate 90°' }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await page
        .getByRole('combobox', { name: 'Authentication panel', exact: true })
        .click();
    await page.getByRole('option', { name: 'Image', exact: true }).click();
    await page
        .locator('#login_panel_image')
        .setInputFiles(await imageFile(page));
    const panel = page.getByRole('dialog', {
        name: 'Edit authentication panel image',
    });
    await panel.getByRole('button', { name: 'Use this image' }).click();
    await expect(panel).toHaveCount(0);
    const response = page.waitForResponse(
        (response) =>
            response.url().includes('/admin/configuration/general') &&
            response.request().method() === 'PUT',
    );
    await page
        .locator('#configuration-form')
        .getByRole('button', { name: 'Save changes' })
        .click();
    const confirmation = page.getByRole('dialog', { name: 'Confirm change' });
    await confirmation
        .getByLabel('Current password')
        .fill('catalog-test-password');
    await confirmation
        .getByRole('button', { name: 'Confirm and save' })
        .click();
    expect((await response).status()).toBeLessThan(400);
    await page.reload();
    await expect(page.getByLabel('Application name')).toHaveValue(
        'Browser saved configuration',
    );
    await expect(page.getByAltText('Preview of Logo').first()).toBeVisible();
    await expect(
        page.getByAltText('Preview of Authentication panel image').first(),
    ).toBeVisible();
    await expect(page.getByText('Currently saved').first()).toBeVisible();
    for (const label of ['Logo', 'Authentication panel image']) {
        await expect
            .poll(() =>
                page
                    .getByAltText(`Preview of ${label}`)
                    .first()
                    .evaluate(
                        (image: HTMLImageElement) =>
                            image.complete && image.naturalWidth > 0,
                    ),
            )
            .toBe(true);
    }
});

test('branding editor controls crop, zoom and rotate the image', async ({
    page,
}) => {
    await login(page);
    await page.goto('/admin/configuration');
    await page.locator('#logo').setInputFiles(await imageFile(page));
    const dialog = page.getByRole('dialog', { name: 'Edit logo' });
    const crop = dialog.getByRole('group', { name: 'Crop area' });
    await expect(crop).toBeVisible();
    await dialog.getByRole('combobox', { name: 'Aspect ratio' }).click();
    await page.getByRole('option', { name: '1:1', exact: true }).click();
    await expect
        .poll(async () => {
            const box = await crop.boundingBox();
            return box ? Math.abs(box.width - box.height) < 2 : false;
        })
        .toBe(true);
    const initial = (await crop.boundingBox())!;
    await dialog.getByRole('button', { name: 'Zoom in' }).click();
    const zoomed = (await crop.boundingBox())!;
    expect(Math.abs(zoomed.width - initial.width)).toBeLessThan(2);
    expect(Math.abs(zoomed.height - initial.height)).toBeLessThan(2);
    await dialog.getByRole('button', { name: 'Zoom out' }).click();
    const restored = (await crop.boundingBox())!;
    expect(Math.abs(restored.width - initial.width)).toBeLessThan(2);
    expect(Math.abs(restored.height - initial.height)).toBeLessThan(2);
    await dialog.getByRole('button', { name: 'Rotate 90°' }).click();
    await expect(crop).toBeVisible();
    await expect(dialog.locator('input[type=file]')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Use this image' }).click();
    await expect(dialog).toHaveCount(0);
    const size = await page
        .locator('#logo')
        .evaluate(async (input: HTMLInputElement) => {
            const image = await createImageBitmap(input.files![0]);
            const result = { width: image.width, height: image.height };
            image.close();
            return result;
        });
    expect(size.width).toBe(size.height);
});

test('zoom scales the image within a fixed crop and exports the visible result', async ({
    page,
}) => {
    await login(page);
    await page.goto('/admin/configuration');
    await page.locator('#logo').setInputFiles(await imageFile(page));
    const dialog = page.getByRole('dialog', { name: 'Edit logo' });
    const crop = dialog.getByRole('group', { name: 'Crop area' });
    const preview = dialog.getByRole('img', { name: 'Image preview' });
    await expect(crop).toBeVisible();
    const bounds = (await crop.boundingBox())!;
    const before = await preview.evaluate(
        (element) => getComputedStyle(element).transform,
    );
    for (let i = 0; i < 3; i++)
        await dialog.getByRole('button', { name: 'Zoom out' }).click();
    await expect
        .poll(() =>
            preview.evaluate((element) => getComputedStyle(element).transform),
        )
        .not.toBe(before);
    const after = (await crop.boundingBox())!;
    expect(Math.abs(after.width - bounds.width)).toBeLessThan(2);
    expect(Math.abs(after.height - bounds.height)).toBeLessThan(2);
    const beforePinch = await preview.evaluate(
        (element) => getComputedStyle(element).transform,
    );
    const singleTouchReachesCropper = await dialog
        .getByRole('application', { name: 'Image cropper' })
        .evaluate((element) => {
            const send = (type: string, pointerId: number, clientX: number) =>
                element.dispatchEvent(
                    new PointerEvent(type, {
                        bubbles: true,
                        pointerType: 'touch',
                        pointerId,
                        clientX,
                        clientY: 100,
                    }),
                );
            send('pointerdown', 1, 100);
            send('pointerdown', 2, 200);
            send('pointermove', 2, 180);
            send('pointerup', 1, 100);
            let reached = false;
            element.addEventListener(
                'pointermove',
                () => {
                    reached = true;
                },
                { once: true },
            );
            send('pointermove', 2, 180);
            send('pointerup', 2, 180);
            return reached;
        });
    expect(singleTouchReachesCropper).toBe(true);
    await expect
        .poll(() =>
            preview.evaluate((element) => getComputedStyle(element).transform),
        )
        .not.toBe(beforePinch);
    expect(
        Math.abs((await crop.boundingBox())!.width - bounds.width),
    ).toBeLessThan(2);
    await dialog.getByRole('button', { name: 'Use this image' }).click();
    await expect(dialog).toHaveCount(0);
    const pixels = await page
        .locator('#logo')
        .evaluate(async (input: HTMLInputElement) => {
            const image = await createImageBitmap(input.files![0]);
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const context = canvas.getContext('2d')!;
            context.drawImage(image, 0, 0);
            image.close();
            return {
                corner: context.getImageData(0, 0, 1, 1).data[3],
                center: Array.from(
                    context.getImageData(
                        Math.floor(canvas.width / 2),
                        Math.floor(canvas.height / 2),
                        1,
                        1,
                    ).data,
                ),
            };
        });
    expect(pixels.corner).toBe(0);
    expect(pixels.center[0]).toBeGreaterThan(200);
    expect(pixels.center[3]).toBe(255);
    const patterned = await page.evaluate(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 120;
        canvas.height = 80;
        const context = canvas.getContext('2d')!;
        context.fillStyle = 'red';
        context.fillRect(0, 0, 120, 80);
        context.fillStyle = 'lime';
        context.fillRect(45, 0, 30, 80);
        return canvas.toDataURL('image/png').split(',')[1];
    });
    await page.locator('#logo').setInputFiles({
        name: 'pattern.png',
        mimeType: 'image/png',
        buffer: Buffer.from(patterned, 'base64'),
    });
    await expect(crop).toBeVisible();
    for (let i = 0; i < 3; i++)
        await dialog.getByRole('button', { name: 'Zoom in' }).click();
    await dialog.getByRole('button', { name: 'Use this image' }).click();
    await expect(dialog).toHaveCount(0);
    const zoomedPixel = await page
        .locator('#logo')
        .evaluate(async (input: HTMLInputElement) => {
            const image = await createImageBitmap(input.files![0]);
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const context = canvas.getContext('2d')!;
            context.drawImage(image, 0, 0);
            image.close();
            return Array.from(
                context.getImageData(
                    Math.floor(canvas.width * 0.35),
                    Math.floor(canvas.height / 2),
                    1,
                    1,
                ).data,
            );
        });
    expect(zoomedPixel[1]).toBeGreaterThan(200);
    expect(zoomedPixel[0]).toBeLessThan(50);
});
