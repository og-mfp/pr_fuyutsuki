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
    await page.goto('/settings/localization');
    await page.getByLabel('Language').click();
    await page.getByRole('option', { name: 'Bahasa Indonesia' }).click();
    await page.getByLabel('Date format').click();
    await page.getByRole('option', { name: 'DD/MM/YYYY' }).click();
    await page.getByLabel('Time format').click();
    await page.getByRole('option', { name: '12-hour (AM & PM)' }).click();
    await page.getByRole('button', { name: 'Save localization' }).click();
    await page.goto('/finance?period=weekly&date=2026-11-25');
    const addEntry = page.getByRole('button', { name: 'Add entry' });
    await expect(
        page
            .locator('section[aria-label="Finance entries"]')
            .getByLabel('Search entries'),
    ).toBeVisible();
    await addEntry.click();
    const entryDate = page.getByLabel('Date', { exact: true }).last();
    await expect(entryDate).toHaveAttribute('type', 'text');
    await entryDate.fill('');
    await entryDate.pressSequentially('25/11/2026');
    await expect(entryDate).toHaveValue('25/11/2026');
    await page
        .getByRole('button', { name: 'Open date picker for Date' })
        .click();
    await page.getByRole('button', { name: /26 November 2026/ }).click();
    await expect(entryDate).toHaveValue('26/11/2026');
    await expect(
        page.locator('input[type="hidden"][name="date"]').last(),
    ).toHaveValue('2026-11-26');
    await entryDate.fill('25/11/2026');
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
    await expect(
        page
            .getByRole('row')
            .filter({ hasText: 'Browser sale' })
            .getByText('25/11/2026'),
    ).toBeVisible();
    await expect(
        page.getByRole('heading', {
            name: 'Summary: 23/11/2026 to 29/11/2026',
        }),
    ).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Actions' })).toHaveCSS(
        'text-align',
        'right',
    );
    await expect(
        page.getByRole('button', { name: 'Edit', exact: true }).locator('..'),
    ).toHaveCSS('justify-content', /^(flex|flow)-end$/);
    await expect(
        page.getByRole('img', {
            name: 'Income 0.00 USD, expenses 10.50 USD. Columns share the same scale.',
        }),
    ).toBeVisible();
    await expect(page.getByText('-10.50 USD', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByLabel('Description').fill('Unsaved change');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Add entry' }).click();
    await expect(
        page.getByLabel('Date', { exact: true }).last(),
    ).toHaveAttribute('type', 'date');
    await expect(
        page.getByRole('button', { name: 'Open date picker for Date' }),
    ).toHaveCount(0);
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
    await page.goto('/settings/localization');
    await page.getByLabel('Date format').click();
    await page.getByRole('option', { name: 'MM/DD/YYYY' }).click();
    await page.getByRole('button', { name: 'Save localization' }).click();
    await page.goto('/finance?period=weekly&date=2026-11-25');
    await expect(page.getByRole('button', { name: 'Columns' })).toBeVisible();
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByLabel('Period').click();
    await page.getByRole('option', { name: 'Yearly' }).click();
    await page.getByLabel('Date', { exact: true }).fill('04/10/2025');
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page).toHaveURL(
        (url) =>
            url.searchParams.get('period') === 'yearly' &&
            url.searchParams.get('date') === '2025-04-10',
    );
    await expect(
        page.getByRole('heading', {
            name: 'Summary: 01/01/2025 to 12/31/2025',
        }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Filters' }).click();
    await expect(page.getByLabel('Period')).toContainText('Yearly');
    await expect(page.getByLabel('Date', { exact: true })).toHaveValue(
        '04/10/2025',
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
    await page.goto('/settings/localization');
    await page.getByLabel('Date format').click();
    await page.getByRole('option', { name: 'YYYY-MM-DD' }).click();
    await page.getByRole('button', { name: 'Save localization' }).click();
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
    await expect(
        page
            .getByRole('row')
            .filter({ hasText: 'Page entry 5' })
            .getByText('2026-11-25'),
    ).toBeVisible();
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
