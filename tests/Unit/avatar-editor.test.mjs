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
        root: fileURLToPath(new URL('../..', import.meta.url)),
        cacheDir: 'node_modules/.vite-avatar-editor-test',
        optimizeDeps: {
            entries: ['resources/js/components/features/AvatarEditor.svelte'],
            include: [
                'svelte',
                '@we-are-singular/svelte-chop-chop',
                'tailwind-merge',
                'tailwind-variants',
            ],
        },
        plugins: [
            svelte(),
            {
                name: 'avatar-editor-fixture',
                resolveId(id) {
                    if (id === '/avatar-editor-entry.js')
                        return '\0avatar-editor-entry';
                },
                load(id) {
                    if (id === '\0avatar-editor-entry')
                        return `import { mount } from 'svelte'; import AvatarEditor from '/resources/js/components/features/AvatarEditor.svelte'; mount(AvatarEditor, { target: document.getElementById('app'), props: { onSave: async (blob) => { const image = await createImageBitmap(blob); document.getElementById('output').textContent = blob.type + ':' + image.width + 'x' + image.height; image.close(); } } });`;
                },
                configureServer(vite) {
                    vite.middlewares.use('/avatar-editor-test', (_req, res) => {
                        res.setHeader('Content-Type', 'text/html');
                        res.end(
                            '<div id="app"></div><output id="output"></output><script type="module" src="/avatar-editor-entry.js"></script>',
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
    url = server.resolvedUrls.local[0] + 'avatar-editor-test';
    browser = await chromium.launch({ headless: true });
});
after(async () => {
    await browser?.close();
    await server?.close();
});

void test('avatar editor uses the shared cropper and exports a 512 pixel square WebP', async () => {
    const page = await browser.newPage();
    try {
        await page.goto(url);
        const file = page.locator('input[type=file]');
        await file.waitFor();
        assert.equal(
            await file.getAttribute('accept'),
            'image/jpeg,image/png,image/webp',
        );
        const image = await page.evaluate(() => {
            const canvas = document.createElement('canvas');
            canvas.width = 1800;
            canvas.height = 1400;
            canvas.getContext('2d').fillRect(0, 0, canvas.width, canvas.height);
            return canvas.toDataURL('image/png').split(',')[1];
        });
        await file.setInputFiles({
            name: 'large.png',
            mimeType: 'image/png',
            buffer: Buffer.from(image, 'base64'),
        });
        await page
            .getByText('Image ready for cropping')
            .waitFor({ state: 'attached' });
        await page.getByRole('button', { name: 'Use this image' }).click();
        await page.waitForFunction(
            () => document.getElementById('output').textContent !== '',
        );
        const output = await page.locator('#output').textContent();
        const match = /^image\/webp:(\d+)x(\d+)$/.exec(output);
        assert.ok(match, `Expected WebP output, got ${output}`);
        assert.equal(match[1], match[2]);
        assert.equal(Number(match[1]), 512);
    } finally {
        await page.close();
    }
});

void test('avatar editor rejects files exceeding 2 MiB', async () => {
    const page = await browser.newPage();
    try {
        await page.goto(url);
        const file = page.locator('input[type=file]');
        await file.waitFor();
        await file.setInputFiles({
            name: 'large.png',
            mimeType: 'image/png',
            buffer: Buffer.alloc(2 * 1024 * 1024 + 1),
        });
        await page
            .getByRole('alert')
            .getByText('This image is too large.')
            .waitFor();
        assert.equal(
            await page.getByRole('button', { name: 'Use this image' }).count(),
            0,
        );
    } finally {
        await page.close();
    }
});
