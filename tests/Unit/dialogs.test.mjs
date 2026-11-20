import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { createServer } from 'vite';

const cacheDir = mkdtempSync(join(tmpdir(), 'fuyutsuki-dialog-vite-'));
let server;
let browser;
let url;
before(async () => {
    server = await createServer({
        configFile: false,
        root: fileURLToPath(new URL('../..', import.meta.url)),
        plugins: [
            tailwindcss(),
            svelte(),
            {
                name: 'dialog-test-page',
                configureServer(server) {
                    server.middlewares.use('/dialog-test', (_req, res) => {
                        res.setHeader('Content-Type', 'text/html');
                        res.end(
                            `<html><body><div id="app"></div><script type="module">import '/resources/css/app.css'; import { mount } from '/node_modules/svelte/src/index-client.js'; import Fixture from '/tests/fixtures/Dialogs.svelte'; mount(Fixture, { target: document.getElementById('app') });</script></body></html>`,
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
        optimizeDeps: { exclude: ['svelte'] },
        cacheDir,
        server: { host: '127.0.0.1', port: 0 },
    });
    await server.listen();
    url = server.resolvedUrls.local[0] + 'dialog-test';
    browser = await chromium.launch({ headless: true });
});
after(async () => {
    await browser?.close();
    await server?.close();
    rmSync(cacheDir, { recursive: true, force: true });
});

async function open(options = {}) {
    const page = await browser.newPage(options);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page
        .getByRole('button', { name: 'Open dialog', exact: true })
        .waitFor();
    assert.deepEqual(errors, []);
    return page;
}

void test('pending confirmation ignores Escape and completes exactly once', async () => {
    const page = await open();
    try {
        await page.getByRole('button', { name: 'Open confirmation' }).click();
        await page.clock.install();
        await page
            .getByRole('button', { name: 'Confirm', exact: true })
            .click();
        await expect(
            page.getByRole('button', { name: 'Cancel' }),
        ).toBeDisabled();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('alertdialog')).toHaveAttribute(
            'data-state',
            'open',
        );
        await page.clock.runFor(1300);
        await expect(page.getByRole('alertdialog')).toHaveCount(0);
        await expect(page.getByRole('status')).toHaveText('Completed: 1');
    } finally {
        await page.close();
    }
});

for (const kind of ['dialog', 'alert', 'sheet']) {
    void test(`${kind} keeps long content within the viewport with reachable actions`, async () => {
        const page = await open({
            viewport: { width: 280, height: 240 },
            reducedMotion: 'reduce',
        });
        try {
            await page
                .getByRole('button', { name: `Open ${kind}`, exact: true })
                .click();
            const dialog = page.getByRole(
                kind === 'alert' ? 'alertdialog' : 'dialog',
            );
            await expect(dialog).toBeVisible();
            const box = await dialog.boundingBox();
            assert.ok(box.y >= 0, `top ${box.y} must be in viewport`);
            assert.ok(
                box.y + box.height <= 240,
                `bottom ${box.y + box.height} must be in viewport`,
            );
            assert.ok(
                box.x >= 0 && box.x + box.width <= 280,
                `horizontal bounds: ${JSON.stringify(box)}`,
            );
            const action = dialog.getByRole('button', {
                name: kind === 'alert' ? 'Cancel' : 'Done',
                exact: true,
            });
            await action.click();
            await expect(dialog).toHaveCount(0);
            await expect(
                page.getByRole('button', { name: `Open ${kind}`, exact: true }),
            ).toBeFocused();
        } finally {
            await page.close();
        }
    });
}

for (const reducedMotion of ['no-preference', 'reduce']) {
    void test(`overlay motion and Escape dismissal respect ${reducedMotion}`, async () => {
        const page = await open({ reducedMotion });
        try {
            for (const kind of ['dialog', 'alert', 'sheet', 'drawer']) {
                const trigger = page.getByRole('button', {
                    name: `Open ${kind}`,
                    exact: true,
                });
                await trigger.click();
                const content = page.getByRole(
                    kind === 'alert' ? 'alertdialog' : 'dialog',
                );
                await expect(content).toBeVisible();
                const prefix = kind === 'alert' ? 'alert-dialog' : kind;
                for (const part of ['content', 'overlay']) {
                    const name = await page
                        .locator(`[data-slot="${prefix}-${part}"]`)
                        .evaluate(
                            (element) =>
                                getComputedStyle(element).animationName,
                        );
                    assert.equal(
                        name === 'none',
                        reducedMotion === 'reduce',
                        `${kind} ${part}: ${name}`,
                    );
                }
                await page.keyboard.press('Escape');
                await expect(content).toHaveCount(0);
                await expect(trigger).toBeFocused();
            }
        } finally {
            await page.close();
        }
    });
}
