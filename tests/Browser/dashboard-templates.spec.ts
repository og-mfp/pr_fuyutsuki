import { expect, test } from '@playwright/test';

test('search templates, choose a size and view the sample graph', async ({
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
    const remove = page.getByRole('button', { name: 'Remove Demo overview' });
    if (await remove.count()) await remove.click();
    await page.getByLabel('Search widget templates').fill('demo');
    await expect(
        page.getByRole('button', { name: 'Add Demo overview' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Add Demo overview' }).click();
    await page.getByLabel('Size for Demo overview').selectOption('6x2');
    await page.getByRole('button', { name: 'Save dashboard' }).click();
    await expect(
        page.getByRole('button', { name: 'Edit dashboard' }),
    ).toBeVisible();
    await page.reload();
    await expect(
        page.getByRole('img', { name: /Demo overview graph/ }),
    ).toBeVisible();
    const graphFits = await page
        .getByRole('img', { name: /Demo overview graph/ })
        .evaluate((graph) =>
            [
                ...graph.querySelectorAll('.bg-primary, .bg-muted-foreground'),
            ].every(
                (bar) =>
                    bar.getBoundingClientRect().right <=
                    graph.getBoundingClientRect().right + 1,
            ),
        );
    expect(graphFits).toBe(true);
    await page.getByRole('button', { name: 'Edit dashboard' }).click();
    await expect(page.getByLabel('Size for Demo overview')).toHaveValue('6x2');
    await page.getByLabel('Size for Demo overview').selectOption('3x4');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('button', { name: 'Edit dashboard' }).click();
    await expect(page.getByLabel('Size for Demo overview')).toHaveValue('6x2');
});
