import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const longSummary = `long-summary-${'x'.repeat(300)}`;
const longRoute = `admin.${'route'.repeat(70)}`;
const events = Array.from({ length: 13 }, (_, index) => ({
    reference_id: `diagnostic-reference-${String(index + 1).padStart(2, '0')}`,
    error_code: `FUY-TEST-${String(index + 1).padStart(3, '0')}`,
    http_status: index === 0 ? 503 : 500,
    severity: index === 0 ? 'critical' : 'error',
    route_name: index === 0 ? longRoute : `admin.example-${index + 1}`,
    exception_class:
        index === 0
            ? `App\\Exceptions\\${'Failure'.repeat(45)}`
            : 'App\\Exceptions\\Example',
    summary: index === 0 ? longSummary : `Diagnostic summary ${index + 1}`,
    user_id: 42,
    occured_at: `2026-11-${String(20 - index).padStart(2, '0')} 12:00 UTC`,
}));

async function openMaintenance(page: Page) {
    // The fixture server can coexist with a developer's Vite server and public/hot.
    // Force the existing production manifest assets without touching either server or files.
    const manifest = JSON.parse(
        readFileSync('public/build/manifest.json', 'utf8'),
    );
    await page.route('**/*', async (route) => {
        const request = route.request();
        if (request.resourceType() !== 'document') return route.continue();
        const response = await route.fetch();
        if (!(response.headers()['content-type'] ?? '').includes('text/html'))
            return route.fulfill({ response });
        let html = await response.text();
        if (html.includes('@vite/client')) {
            html = html.replace(
                /<script\s+type="module"\s+src="[^"]+"><\/script>/g,
                '',
            );
            html = html.replace(
                '</head>',
                `<link rel="stylesheet" href="/build/${manifest['resources/css/app.css'].file}"><script type="module" src="/build/${manifest['resources/js/app.ts'].file}"></script></head>`,
            );
        }
        return route.fulfill({ response, body: html });
    });
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
    let injected = 0;
    let deferred = 0;
    await page.route('**/admin/maintenance**', async (route) => {
        if (route.request().method() !== 'GET') return route.continue();
        const response = await route.fetch();
        if (
            !(response.headers()['content-type'] ?? '').includes(
                'application/json',
            )
        )
            return route.fulfill({ response });
        const data = await response.json();
        if ('diagnosticEvents' in data.props) {
            data.props.diagnosticEvents = events;
            injected++;
        }
        if ('windows' in data.props) deferred++;
        return route.fulfill({ response, json: data });
    });
    await page
        .getByRole('link', { name: 'System Health & Maintenance', exact: true })
        .last()
        .click();
    await expect(
        page.getByText('Recorded application errors', { exact: true }),
    ).toBeVisible();
    expect(
        injected,
        'initial Inertia response should contain diagnostics',
    ).toBeGreaterThan(0);
    expect(deferred, 'deferred windows response must complete').toBeGreaterThan(
        0,
    );
}

function diagnostics(page: Page) {
    return page
        .locator('[data-slot="card"]')
        .filter({ hasText: 'Recorded application errors' });
}

test('diagnostics filter across fields and paginate without changing maintenance schedules', async ({
    page,
}) => {
    await openMaintenance(page);
    const card = diagnostics(page);
    const rows = card.locator('tbody tr');
    await expect(rows).toHaveCount(10);
    await expect(
        card.getByText('Diagnostic summary 11', { exact: true }),
    ).toHaveCount(0);
    await card.getByRole('button', { name: 'Go to next page' }).click();
    await expect(rows).toHaveCount(3);
    await expect(
        card.getByText('Diagnostic summary 11', { exact: true }),
    ).toBeVisible();
    const filter = card.getByLabel('Search errors');
    for (const term of [
        'fuy-test-002',
        'summary 2',
        'admin.example-2',
        'reference-02',
    ]) {
        await filter.fill(term);
        await expect(rows).toHaveCount(1);
        await expect(rows.first()).toContainText('FUY-TEST-002');
    }
    await filter.fill('no-such-diagnostic');
    await expect(card.getByText('No recorded errors.')).toBeVisible();
    await filter.clear();
    await expect(rows).toHaveCount(10);
});

test('diagnostic details stay scrollable and reachable in a short mobile viewport', async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 480 });
    await openMaintenance(page);
    const trigger = diagnostics(page)
        .getByRole('button', { name: 'View details' })
        .first();
    await trigger.click();
    const dialog = page.getByRole('dialog', {
        name: 'Diagnostic event details',
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(events[0].reference_id)).toBeVisible();
    const summary = dialog.getByText(longSummary, { exact: true });
    await expect(summary).toBeVisible();
    const rect = await summary.evaluate((el) => {
        const bounds = el.getBoundingClientRect();
        return {
            left: bounds.left,
            right: bounds.right,
            scrollWidth: el.scrollWidth,
            clientWidth: el.clientWidth,
        };
    });
    expect(rect.left).toBeGreaterThanOrEqual(0);
    expect(rect.right).toBeLessThanOrEqual(320);
    expect(rect.scrollWidth).toBeLessThanOrEqual(rect.clientWidth + 1);
    const occurred = dialog.getByText(events[0].occured_at, { exact: true });
    await occurred.scrollIntoViewIfNeeded();
    await expect(occurred).toBeInViewport();
    const close = dialog
        .getByRole('button', { name: 'Close', exact: true })
        .last();
    await close.click();
    await expect(dialog).toBeHidden();
});

test('short mobile dialog allows scrolling to the last detail and Close', async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 480 });
    await openMaintenance(page);
    const trigger = diagnostics(page)
        .getByRole('button', { name: 'View details' })
        .nth(1);
    await trigger.click();
    const dialog = page.getByRole('dialog', {
        name: 'Diagnostic event details',
    });
    await expect(dialog).toBeVisible();
    const occurred = dialog.getByText(events[1].occured_at, { exact: true });
    await occurred.scrollIntoViewIfNeeded();
    const detailBounds = await occurred.boundingBox();
    const dialogBounds = await dialog.boundingBox();
    expect(detailBounds!.y + detailBounds!.height).toBeLessThanOrEqual(
        Math.min(480, dialogBounds!.y + dialogBounds!.height),
    );
    const close = dialog
        .getByRole('button', { name: 'Close', exact: true })
        .last();
    await close.click();
    await expect(dialog).toBeHidden();
});

test('Escape closes diagnostic details and restores focus to its invoking button', async ({
    page,
}) => {
    await openMaintenance(page);
    const trigger = diagnostics(page)
        .getByRole('button', { name: 'View details' })
        .first();
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', {
        name: 'Diagnostic event details',
    });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
});

test('formatted occurred dates are not offered as lexicographically sortable values', async ({
    page,
}) => {
    await openMaintenance(page);
    const heading = diagnostics(page).getByRole('columnheader', {
        name: /Occurred/,
    });
    await expect(heading.getByRole('button')).toHaveCount(0);
});
