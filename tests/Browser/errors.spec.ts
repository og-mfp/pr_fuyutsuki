import { expect, test, type Page } from '@playwright/test';

const referenceId = 'a8e7d6c5-b4a3-4210-9876-123456789abc';

// Render the real compiled error page without enabling local-only preview routes
// or changing exception/authentication handling in the browser fixture server.
async function showError(page: Page, status = 500) {
    const response = await page.request.get('/login');
    expect(response.status()).toBe(200);
    const html = await response.text();
    const match = html.match(
        /(<script\b[^>]*data-page="app"[^>]*>)([\s\S]*?)(<\/script>)/,
    );
    expect(match).not.toBeNull();
    const payload = JSON.parse(match![2]);
    payload.component = 'errors/Index';
    payload.props = {
        ...payload.props,
        status,
        errorCode: 'FUY-SYS-000',
        referenceId,
    };
    payload.url = `/__error-ui/${status}`;
    const encoded = JSON.stringify(payload).replaceAll('<', '\\u003c');
    await page.route(`**/__error-ui/${status}`, (route) =>
        route.fulfill({
            status,
            contentType: 'text/html',
            body: html.replace(match![0], `${match![1]}${encoded}${match![3]}`),
        }),
    );
    await page.goto(`/__error-ui/${status}`);
    await expect(
        page.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeVisible();
}

test('error page asks visitors to notify their administrator', async ({
    page,
}) => {
    await showError(page);
    await expect(
        page.getByText(
            'Please notify your administrator if the problem persists.',
        ),
    ).toBeVisible();
});

test('error references stay inside the card on narrow screens', async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await showError(page);
    const reference = page.locator('code');
    await expect(reference).toHaveText(referenceId);
    const card = await page
        .getByRole('region', { name: 'Something went wrong' })
        .boundingBox();
    const bounds = await reference.boundingBox();
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(
        card!.x + card!.width,
    );
    expect(
        await reference.evaluate(
            (element) => element.getBoundingClientRect().right,
        ),
    ).toBeLessThanOrEqual(320);
});

test('error page follows the selected dark theme', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('appearance', 'dark'));
    await showError(page);
    await expect(page.locator('html')).toHaveClass(/dark/);
    const colors = await page.locator('.error-page').evaluate((element) => ({
        actual: getComputedStyle(element).backgroundColor,
        theme: getComputedStyle(document.documentElement).getPropertyValue('--background').trim(),
    }));
    expect(colors.actual).not.toBe('rgb(255, 255, 255)');
    expect(colors.theme).not.toBe('');
});
