import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';

let server, browser, url;
before(async () => {
    server = await createServer({
        configFile: false,
        cacheDir: 'node_modules/.vite-image-editor-test',
        optimizeDeps: {
            entries: ['tests/fixtures/ImageEditor.svelte'],
            include: ['svelte'],
        },
        root: fileURLToPath(new URL('../..', import.meta.url)),
        plugins: [
            svelte(),
            {
                name: 'image-editor-fixture',
                resolveId(id) {
                    if (id === '/image-editor-entry.js')
                        return '\0image-editor-entry';
                },
                load(id) {
                    if (id === '\0image-editor-entry')
                        return `import { mount } from 'svelte'; import Fixture from '/tests/fixtures/ImageEditor.svelte'; mount(Fixture, { target: document.getElementById('app') });`;
                },
                configureServer(server) {
                    server.middlewares.use(
                        '/image-editor-test',
                        (_req, res) => {
                            res.setHeader('Content-Type', 'text/html');
                            res.end(
                                '<div id="app"></div><script type="module" src="/image-editor-entry.js"></script>',
                            );
                        },
                    );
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
    url = server.resolvedUrls.local[0] + 'image-editor-test';
    browser = await chromium.launch({ headless: true });
});
after(async () => {
    await browser?.close();
    await server?.close();
});

void test('cropper loads an image, rotates and exports the requested size, with optional controls disabled', async () => {
    const page = await browser.newPage();
    try {
        await page.goto(url);
        await page
            .locator('input[type=file]')
            .first()
            .waitFor({ timeout: 15000 });
        const image = await page.evaluate(() => {
            const canvas = document.createElement('canvas');
            canvas.width = 160;
            canvas.height = 80;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'red';
            ctx.fillRect(0, 0, 80, 80);
            ctx.fillStyle = 'blue';
            ctx.fillRect(80, 0, 80, 80);
            return canvas.toDataURL('image/png').split(',')[1];
        });
        await page
            .locator('input[type=file]')
            .first()
            .setInputFiles({
                name: 'image.png',
                mimeType: 'image/png',
                buffer: Buffer.from(image, 'base64'),
            });
        await page.getByRole('button', { name: 'Rotate 90°' }).click();
        await page.getByLabel('Maximum output width').fill('40');
        await page
            .getByRole('button', { name: 'Use this image' })
            .first()
            .click();
        await page
            .getByTestId('output')
            .getByText('40x80:255,0:0,255')
            .waitFor();
        await page
            .locator('input[type=file]')
            .nth(1)
            .setInputFiles({
                name: 'image.png',
                mimeType: 'image/png',
                buffer: Buffer.from(image, 'base64'),
            });
        await page.getByAltText('Selected preview').waitFor();
        assert.equal(
            await page.getByRole('button', { name: 'Rotate 90°' }).count(),
            1,
        );
        assert.equal(await page.getByLabel('Maximum output width').count(), 1);
        await page
            .locator('input[type=file]')
            .nth(1)
            .setInputFiles({
                name: 'invalid.png',
                mimeType: 'image/png',
                buffer: Buffer.from('not an image'),
            });
        await page
            .getByRole('alert')
            .getByText('This image could not be opened.')
            .waitFor();
        assert.equal(await page.getByAltText('Selected preview').count(), 0);
    } finally {
        await page.close();
    }
});

void test('configurable upload limit and output constraints are enforced', async () => {
    const page = await browser.newPage();
    try {
        await page.goto(url);
        const input = page.locator('input[type=file]').nth(2);
        await input.waitFor();
        await input.setInputFiles({
            name: 'large.png',
            mimeType: 'image/png',
            buffer: Buffer.alloc(1001),
        });
        await page
            .getByRole('alert')
            .getByText(/too large/i)
            .waitFor({ timeout: 3000 });
        const image = await page.evaluate(() => {
            const canvas = document.createElement('canvas');
            canvas.width = 160;
            canvas.height = 80;
            return canvas.toDataURL('image/png').split(',')[1];
        });
        await input.setInputFiles({
            name: 'image.png',
            mimeType: 'image/png',
            buffer: Buffer.from(image, 'base64'),
        });
        await page
            .getByRole('button', { name: 'Use this image' })
            .last()
            .click();
        await page
            .getByTestId('limited-output')
            .getByText('image/webp:40x20')
            .waitFor();
    } finally {
        await page.close();
    }
});
