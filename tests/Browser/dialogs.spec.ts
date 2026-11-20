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

test('confirmation cannot be dismissed with Escape while its action is pending', async ({
    page,
}) => {
    await page.goto('/admin/ui/shared-confirm-dialog');
    await page.getByRole('button', { name: 'Open confirmation' }).click();
    // Freeze the example callback's timer so the pending-state assertion is deterministic.
    await page.clock.install();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('alertdialog')).toHaveAttribute(
        'data-state',
        'open',
    );
    await page.clock.runFor(600);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.locator('p[role="status"]')).toHaveText(
        'Confirmations: 1',
    );
});

test('dialog remains inside a short viewport and scrolls to its actions', async ({
    page,
}) => {
    await page.goto('/admin/ui/dialog');
    await page.setViewportSize({ width: 568, height: 200 });
    await page.getByRole('button', { name: 'Edit profile example' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const box = (await dialog.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(16);
    expect(box.y + box.height).toBeLessThanOrEqual(184);
    await dialog.getByRole('button', { name: 'Save example' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(
        page.getByText('Saved name: Ada', { exact: true }),
    ).toBeVisible();
});
