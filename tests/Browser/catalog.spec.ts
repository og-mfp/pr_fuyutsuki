import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { compile } from 'svelte/compiler';
import catalog from '../../resources/js/lib/ui-catalog.json' with { type: 'json' };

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

test('every copied usage example compiles as Svelte', () => {
    for (const entry of catalog) {
        const source = readFileSync(
            `resources/js/pages/${entry.page}.svelte`,
            'utf8',
        );
        const example = source.match(/const usage = `([\s\S]*?)`;/)?.[1];
        expect(example, entry.slug).toBeDefined();
        compile(
            example!
                .replaceAll('<\\x2fscript>', '</script>')
                .replaceAll('\\`', '`')
                .replaceAll('\\${', '${'),
            {
                filename: `${entry.page}.example.svelte`,
            },
        );
    }
});

test('every catalog entry renders without browser errors', async ({ page }) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    for (const entry of catalog) {
        const response = await page.goto(`/admin/ui/${entry.slug}`);
        expect(response?.status(), entry.slug).toBe(200);
        await expect(
            page.getByRole('heading', {
                name: entry.name,
                exact: true,
                level: 1,
            }),
        ).toBeVisible();
        await expect(
            page.getByRole('link', { name: 'Back to catalog' }),
        ).toBeVisible();
    }
    expect(errors).toEqual([]);
});

test('catalog search, dark mode and mobile navigation', async ({ page }) => {
    await page.goto('/admin/ui');
    await page.getByLabel('Search components').fill('checkbox');
    await expect(
        page.locator('main a[href$="/admin/ui/checkbox"]'),
    ).toHaveCount(1);
    await expect(page.locator('main a[href$="/admin/ui/dialog"]')).toHaveCount(
        0,
    );
    await page.getByRole('button', { name: 'Dark', exact: true }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBe(true);
});

test('icon search filters the curated app icons', async ({ page }) => {
    await page.goto('/admin/ui/icon-library');
    const icons = page.locator('section[aria-label="Icons"] > div');
    const initialCount = await icons.count();
    expect(initialCount).toBeGreaterThan(0);
    await page
        .getByRole('searchbox', { name: 'Search icons' })
        .fill('shield-check');
    await expect(page.locator('section[aria-label="Icons"] code')).toHaveText(
        'shield-check',
    );
    await page.getByRole('searchbox', { name: 'Search icons' }).fill('');
    await expect(icons).toHaveCount(initialCount);
});

test('showcase example copies reusable component usage', async ({
    page,
    context,
}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/admin/ui/button');
    await page.getByRole('button', { name: 'Copy example' }).click();
    await expect(
        page.locator('section[aria-label="Usage example"] [role="status"]'),
    ).toHaveText('Copied example');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
        "import { Button } from '@/components/ui/button';",
    );
});

test('dialog traps focus, saves values and restores focus', async ({
    page,
}) => {
    await page.goto('/admin/ui/dialog');
    const trigger = page.getByRole('button', { name: 'Edit profile example' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        expect(
            await dialog.evaluate((element) =>
                element.contains(document.activeElement),
            ),
        ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    await page.getByLabel('Name', { exact: true }).fill('Grace');
    await page.getByRole('button', { name: 'Save example' }).click();
    await expect(
        page.getByText('Saved name: Grace', { exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Protected form example' }).click();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    await dialog
        .getByRole('button', { name: 'Close', exact: true })
        .last()
        .click();
    await expect(dialog).toHaveCount(0);
});

test('menus and select support keyboard navigation; checkbox submits', async ({
    page,
}) => {
    await page.goto('/admin/ui/dropdown-menu');
    await page.getByRole('button', { name: 'Open actions' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menu')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.getByText(/Action: (Profile|Settings)\./)).toBeVisible();
    await page.goto('/admin/ui/select');
    await page.getByLabel('Frequency', { exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Submit selection' }).click();
    await expect(page.getByRole('status')).toContainText(
        'Submitted: weekly / ',
    );
    await page.goto('/admin/ui/checkbox');
    await page
        .getByRole('checkbox', { name: 'Unchecked', exact: true })
        .focus();
    await page.keyboard.press('Space');
    await page.getByRole('button', { name: 'Submit checkbox' }).click();
    await expect(
        page.getByText('Submitted: Accepted', { exact: true }),
    ).toBeVisible();
});

test('table controls and preserved application pages render', async ({
    page,
}) => {
    await page.goto('/admin/ui/data-table');
    await page.getByRole('button', { name: 'Sort by Name' }).click();
    await page.getByLabel('Filter names').fill('Grace');
    await expect(
        page.getByRole('cell', { name: 'Grace', exact: true }),
    ).toBeVisible();
    await expect(
        page.getByRole('cell', { name: 'Ada', exact: true }),
    ).toHaveCount(0);
    await page.getByLabel('Filter names').fill('');
    await page
        .getByRole('button', { name: 'Go to next page', exact: true })
        .click();
    await expect(
        page.getByRole('button', { name: 'Go to page 2', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    await page.getByRole('button', { name: 'Columns', exact: true }).click();
    await page
        .getByRole('menuitemcheckbox', { name: 'Status', exact: true })
        .click();
    await expect(
        page.getByRole('columnheader', { name: /Status/ }),
    ).toHaveCount(0);
    for (const path of [
        '/dashboard',
        '/settings/profile',
        '/admin',
        '/admin/users',
        '/admin/groups',
        '/admin/permissions',
        '/admin/configuration',
        '/admin/activity-logs',
    ]) {
        expect((await page.goto(path))?.status(), path).toBe(200);
        await expect(page.locator('body')).not.toContainText(
            'Internal Server Error',
        );
    }
});

test('data table actions and CSV export use filtered rows across pages', async ({
    page,
}) => {
    await page.goto('/admin/ui/data-table');
    const action = page.getByRole('button', { name: 'Example action' });
    const columns = page.getByRole('button', { name: 'Columns' });
    const search = page.getByLabel('Filter names');
    const toolbar = search.locator('..').locator('..');
    await expect(columns).toHaveText('');
    expect((await action.boundingBox())!.x).toBeGreaterThan(
        (await columns.boundingBox())!.x,
    );
    for (const width of [1280, 375]) {
        await page.setViewportSize({ width, height: 800 });
        const toolbarBox = (await toolbar.boundingBox())!;
        const searchBox = (await search.boundingBox())!;
        const actionBox = (await action.boundingBox())!;
        expect(Math.abs(searchBox.x - toolbarBox.x)).toBeLessThan(1);
        expect(
            Math.abs(
                actionBox.x + actionBox.width - toolbarBox.x - toolbarBox.width,
            ),
        ).toBeLessThan(1);
    }
    await page.getByRole('button', { name: 'Example action' }).click();
    await expect(page.getByRole('status')).toContainText(
        'Example action used 1 times.',
    );
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('names.csv');
    const csv = readFileSync((await download.path())!, 'utf8');
    expect(csv).toContain('"\'=1+1","Pending, ""review"""');
    expect(csv).toContain('"Margaret","Archived"');
    await page.getByLabel('Filter names').fill('Grace');
    const filteredDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const filteredCsv = readFileSync(
        (await (await filteredDownload).path())!,
        'utf8',
    );
    expect(filteredCsv).toContain('"Grace","Pending"');
    expect(filteredCsv).not.toContain('Margaret');
});

test('tabs show the selected state and place horizontal content below the list', async ({
    page,
}) => {
    await page.goto('/admin/ui/tabs');
    const list = page.getByRole('tablist', { name: 'Project sections' });
    const overview = list.getByRole('tab', { name: 'Overview' });
    const analytics = list.getByRole('tab', { name: 'Analytics' });
    await expect(overview).toHaveAttribute('data-state', 'active');
    const panel = page.locator(
        `[id="${await overview.getAttribute('aria-controls')}"]`,
    );
    expect((await panel.boundingBox())!.y).toBeGreaterThan(
        (await list.boundingBox())!.y,
    );
    await overview.focus();
    await page.keyboard.press('ArrowRight');
    await expect(analytics).toHaveAttribute('data-state', 'active');
    await expect(
        page.getByRole('tabpanel', { name: 'Analytics' }),
    ).toBeVisible();
    const line = page
        .getByRole('tablist', { name: 'Reports' })
        .getByRole('tab', { name: 'Overview' });
    await expect
        .poll(() =>
            line.evaluate(
                (element) => getComputedStyle(element, '::after').opacity,
            ),
        )
        .toBe('1');
    expect(
        await analytics.evaluate(
            (element) => getComputedStyle(element).backgroundColor,
        ),
    ).not.toBe('rgba(0, 0, 0, 0)');
});
