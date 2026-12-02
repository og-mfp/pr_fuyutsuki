import { expect, test } from '@playwright/test';

test('owner manages the finance extension', async ({ page }) => {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
    await page.goto('/admin/extensions');
    await expect(
        page.getByRole('heading', { name: 'Extension Manager' }),
    ).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByLabel('Currency code')).toBeVisible();
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBe(true);
    await page.getByLabel('Default report period').click();
    await page.getByRole('option', { name: 'Yearly' }).click();
    await page.getByLabel('Number format').click();
    await page.getByRole('option', { name: '1.234,56' }).click();
    await page.getByLabel('Currency code').fill('EUR');
    await page.getByLabel('Enable Finance').click();
    await expect(page.getByLabel('Default report period')).toBeDisabled();
    await expect(page.getByLabel('Number format')).toBeDisabled();
    await expect(page.getByLabel('Currency code')).toBeDisabled();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByLabel('Enable Finance')).not.toBeChecked();
    await expect(
        page.getByRole('link', { name: 'Finance', exact: true }),
    ).toHaveCount(0);
    await page.reload();
    await expect(page.getByLabel('Enable Finance')).not.toBeChecked();
    await expect(page.getByLabel('Currency code')).toBeDisabled();
    await page.getByLabel('Enable Finance').click();
    await expect(page.getByLabel('Default report period')).toBeEnabled();
    await expect(page.getByLabel('Number format')).toBeEnabled();
    await expect(page.getByLabel('Currency code')).toHaveValue('EUR');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.goto('/finance');
    await expect(
        page.getByRole('heading', { name: 'Finance', exact: true }),
    ).toBeVisible();
    await expect(page.getByText('0,00 EUR').first()).toBeVisible();
    await expect(
        page.getByRole('link', { name: 'Download PDF' }),
    ).toHaveAttribute('href', /period=yearly/);
    await page.goto('/admin/extensions');
    await page.getByLabel('Default report period').click();
    await page.getByRole('option', { name: 'Monthly' }).click();
    await page.getByLabel('Number format').click();
    await page.getByRole('option', { name: '1,234.56' }).click();
    await page.getByLabel('Currency code').fill('USD');
    await page.getByRole('button', { name: 'Save changes' }).click();
});
