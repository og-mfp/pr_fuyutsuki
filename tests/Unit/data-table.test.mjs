import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';

let server;
let browser;
let url;
before(async () => {
    server = await createServer({
        configFile: false,
        cacheDir: 'node_modules/.vite-data-table-test',
        optimizeDeps: {
            entries: ['tests/fixtures/DataTable.svelte'],
            include: ['svelte'],
        },
        root: fileURLToPath(new URL('../..', import.meta.url)),
        plugins: [
            svelte(),
            {
                name: 'data-table-test-page',
                resolveId(id) {
                    if (id === '/data-table-entry.js')
                        return '\0data-table-entry';
                },
                load(id) {
                    if (id === '\0data-table-entry')
                        return `import { mount } from 'svelte'; import Fixture from '/tests/fixtures/DataTable.svelte'; mount(Fixture, { target: document.getElementById('app') });`;
                },
                configureServer(server) {
                    server.middlewares.use('/data-table-test', (_req, res) => {
                        res.setHeader('Content-Type', 'text/html');
                        res.end(
                            `<html><body><div id="app"></div><script type="module" src="/data-table-entry.js"></script></body></html>`,
                        );
                    });
                },
            },
        ],
        resolve: {
            alias: {
                '@': fileURLToPath(
                    new URL('../../resources/js', import.meta.url),
                ),
            },
        },
        server: { host: '127.0.0.1', port: 0 },
    });
    await server.listen();
    url = server.resolvedUrls.local[0] + 'data-table-test';
    browser = await chromium.launch({ headless: true });
});
after(async () => {
    await browser?.close();
    await server?.close();
});

async function open() {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
        if (response.status() >= 400)
            errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto(url);
    try {
        await page.getByRole('table').first().waitFor({ timeout: 15000 });
    } catch (error) {
        throw new Error(
            `${error.message}\nBrowser errors: ${JSON.stringify(errors)}\n${await page.locator('body').innerText()}`,
        );
    }
    assert.deepEqual(errors, []);
    return page;
}

void test('filter input exposes its supplied accessible label', async () => {
    const page = await open();
    try {
        assert.equal(
            await page
                .getByRole('textbox', { name: 'Filter names', exact: true })
                .count(),
            1,
        );
    } finally {
        await page.close();
    }
});

void test('page size controls name their purpose and display nonstandard active sizes', async () => {
    const page = await open();
    try {
        for (const [region, size] of [
            ['Client table', 2],
            ['Server table', 25],
        ]) {
            const select = page
                .getByRole('region', { name: region })
                .getByRole('combobox');
            assert.equal((await select.textContent()).trim(), `${size} rows`);
            assert.equal(
                await select.getAttribute('aria-label'),
                'Rows per page',
            );
        }
    } finally {
        await page.close();
    }
});

void test('client sorting, filtering, visibility and pagination remain reactive', async () => {
    const page = await open();
    try {
        const table = page.getByRole('region', { name: 'Client table' });
        await table
            .getByRole('button', { name: 'Go to next page', exact: true })
            .click();
        await expect(
            table.getByRole('cell', { name: 'Linus', exact: true }),
        ).toBeVisible();
        await table
            .getByRole('textbox', { name: 'Filter names', exact: true })
            .fill('Grace');
        await expect(
            table.getByRole('cell', { name: 'Grace', exact: true }),
        ).toBeVisible();
        await expect(
            table.getByRole('button', {
                name: 'Go to previous page',
                exact: true,
            }),
        ).toBeDisabled();
        await table
            .getByRole('textbox', { name: 'Filter names', exact: true })
            .fill('');
        await table
            .getByRole('button', { name: 'Sort by Name', exact: true })
            .click();
        await expect(
            table.getByRole('columnheader', { name: /Name/ }),
        ).toHaveAttribute('aria-sort', 'ascending');
        await expect(table.locator('tbody tr').first()).toContainText('Ada');
        await table
            .getByRole('button', { name: 'Sort by Name', exact: true })
            .click();
        await expect(table.locator('tbody tr').first()).toContainText(
            'Margaret',
        );
        await table
            .getByRole('button', { name: 'Columns', exact: true })
            .click();
        await page
            .getByRole('menuitemcheckbox', { name: 'Status', exact: true })
            .click();
        await page.keyboard.press('Escape');
        await expect(
            table.getByRole('columnheader', { name: /Status/ }),
        ).toHaveCount(0);
        await table
            .getByRole('textbox', { name: 'Filter names', exact: true })
            .fill('absent');
        await expect(
            table.getByRole('cell', { name: 'No matching names.' }),
        ).toHaveAttribute('colspan', '1');
    } finally {
        await page.close();
    }
});

void test('pending server search survives unrelated pagination prop updates', async () => {
    const page = await open();
    try {
        await page.clock.install();
        const table = page.getByRole('region', { name: 'Server table' });
        const input = table.getByRole('textbox', {
            name: 'Search users',
            exact: true,
        });
        await input.fill('Grace');
        await table
            .getByRole('button', { name: 'Go to next page', exact: true })
            .click();
        await expect(input).toHaveValue('Grace');
        await page.clock.runFor(300);
        await expect(
            table.getByRole('status', { name: 'Server search' }),
        ).toHaveText('Grace');
        await expect(
            table.getByRole('status', { name: 'Server page' }),
        ).toHaveText('2');
    } finally {
        await page.close();
    }
});
