import { expect, test } from '@playwright/test';

test('finance cancels edits and retains report filters after mutations', async ({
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
    await page.goto('/finance?period=weekly&date=2026-11-25');
    const addEntry = page.getByRole('button', { name: 'Add entry' });
    await expect(
        addEntry.locator('..').getByLabel('Search entries'),
    ).toBeVisible();
    await addEntry.click();
    await page.getByLabel('Date', { exact: true }).last().fill('2026-11-25');
    await page.getByLabel('Type', { exact: true }).click();
    await page.getByRole('option', { name: 'Expense' }).click();
    await page.getByLabel('Description').fill('Browser sale');
    await page.getByLabel('Amount').fill('10.50');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page).toHaveURL(
        (url) =>
            url.searchParams.get('period') === 'weekly' &&
            url.searchParams.get('date') === '2026-11-25',
    );
    await expect(page.getByText('Browser sale')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Actions' })).toHaveCSS(
        'text-align',
        'right',
    );
    await expect(
        page.getByRole('button', { name: 'Edit', exact: true }).locator('..'),
    ).toHaveCSS('justify-content', /^(flex|flow)-end$/);
    await expect(
        page.getByRole('img', {
            name: 'Income 0.00, expenses 10.50. Columns share the same scale.',
        }),
    ).toBeVisible();
    await expect(page.getByText('-10.50', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByLabel('Description').fill('Unsaved change');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.getByRole('button', { name: 'Add entry' }).click();
    await expect(page.getByLabel('Description')).toHaveValue('');
    await expect(page.getByLabel('Amount')).toHaveValue('');
    await expect(page.getByText('Browser sale')).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page).toHaveURL(
        (url) =>
            url.searchParams.get('period') === 'weekly' &&
            url.searchParams.get('date') === '2026-11-25',
    );
    await expect(page.getByText('Browser sale')).toHaveCount(0);
});

test('finance entries use the shared table controls and summary card', async ({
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
    await page.goto('/finance?period=weekly&date=2026-11-25');
    await expect(page.getByRole('button', { name: 'Columns' })).toBeVisible();
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByLabel('Period').click();
    await page.getByRole('option', { name: 'Yearly' }).click();
    await page.getByLabel('Date', { exact: true }).fill('2025-04-10');
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page).toHaveURL(
        (url) =>
            url.searchParams.get('period') === 'yearly' &&
            url.searchParams.get('date') === '2025-04-10',
    );
    await expect(
        page.getByRole('heading', {
            name: 'Summary: 2025-01-01 to 2025-12-31',
        }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Filters' }).click();
    await expect(page.getByLabel('Period')).toContainText('Yearly');
    await expect(page.getByLabel('Date', { exact: true })).toHaveValue(
        '2025-04-10',
    );
    await page.keyboard.press('Escape');
    await expect(
        page.getByRole('button', { name: 'Go to next page' }),
    ).toBeDisabled();
    await expect(
        page
            .locator('[data-slot="card"]')
            .filter({ has: page.getByRole('heading', { name: /Summary:/ }) }),
    ).toBeVisible();
});

test('finance table pages server rows while retaining report filters', async ({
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
    await page.goto('/finance?period=weekly&date=2026-11-25');
    for (let index = 0; index < 6; index++) {
        await page.getByRole('button', { name: 'Add entry' }).click();
        await page
            .getByLabel('Date', { exact: true })
            .last()
            .fill('2026-11-25');
        await page.getByLabel('Description').fill(`Page entry ${index}`);
        await page.getByLabel('Amount').fill('1');
        await page.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(
            page.getByText(`Page entry ${index}`, { exact: true }),
        ).toBeVisible();
    }
    await page.getByLabel('Search entries').fill('Page entry 0');
    await expect(page.getByText('of 1 in total')).toBeVisible();
    await expect(page.getByText('Page entry 0', { exact: true })).toBeVisible();
    await page.getByLabel('Search entries').fill('');
    await expect(page.getByText('of 6 in total')).toBeVisible();
    await page.getByLabel('Rows per page').click();
    await page.getByRole('option', { name: '5 rows', exact: true }).click();
    await expect(page.getByText('of 6 in total')).toBeVisible();
    await expect(page.getByText('Page entry 0', { exact: true })).toHaveCount(
        0,
    );
    await page.getByRole('button', { name: 'Go to next page' }).click();
    await expect(page.getByText('Page entry 0', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(
        (url) =>
            url.searchParams.get('page') === '2' &&
            url.searchParams.get('per_page') === '5' &&
            url.searchParams.get('period') === 'weekly' &&
            url.searchParams.get('date') === '2026-11-25',
    );
});
