import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

async function loadResolver(pageLoaders, layoutLoaders) {
    let source = await readFile(
        new URL('../../resources/js/app.ts', import.meta.url),
        'utf8',
    );
    source = source
        .replace(/^import .*;\n/gm, '')
        .replace('import.meta.env.VITE_APP_NAME', 'undefined')
        .replace(
            /import\.meta\.glob<\{[\s\S]*?\}>\('\.\/pages\/\*\*\/\*\.svelte'\)/,
            'pageLoaders',
        )
        .replace(
            /import\('@\/layouts\/([^']+)'\)/g,
            (_, path) => `layoutLoaders['${path}']()`,
        );
    const js = ts.transpile(source, { target: ts.ScriptTarget.ES2022 });
    let options;
    vm.runInNewContext(js, {
        pageLoaders,
        layoutLoaders,
        createInertiaApp(value) {
            options = value;
        },
        initializeTheme() {},
        initializeFlashToast() {},
    });
    return options;
}

test('starts layout loading before the page resolves and preserves its layout', async () => {
    let finishPage;
    const page = new Promise((resolve) => {
        finishPage = resolve;
    });
    const appLayout = {};
    let layoutStarted = false;
    const options = await loadResolver(
        { './pages/dashboard.svelte': () => page },
        {
            'AppLayout.svelte': async () => {
                layoutStarted = true;
                return { default: appLayout };
            },
        },
    );
    const resolving = options.resolve('dashboard');
    assert.equal(layoutStarted, true);
    const pageModule = { default: {} };
    finishPage(pageModule);
    assert.equal(await resolving, pageModule);
    assert.equal(options.layout('dashboard')[0], appLayout);
});

test('preserves the layout for each page category', async () => {
    const app = {};
    const auth = {};
    const settings = {};
    const names = [
        'errors/Index',
        'auth/Login',
        'setup/Index',
        'settings/Profile',
        'dashboard',
    ];
    const pages = Object.fromEntries(
        names.map((name) => [
            `./pages/${name}.svelte`,
            async () => ({ default: {} }),
        ]),
    );
    const options = await loadResolver(pages, {
        'AppLayout.svelte': async () => ({ default: app }),
        'AuthLayout.svelte': async () => ({ default: auth }),
        'settings/Layout.svelte': async () => ({ default: settings }),
    });
    for (const name of names) await options.resolve(name);
    assert.deepEqual(Array.from(options.layout('errors/Index')), []);
    assert.deepEqual(Array.from(options.layout('auth/Login')), [auth]);
    assert.deepEqual(Array.from(options.layout('setup/Index')), [auth]);
    assert.deepEqual(Array.from(options.layout('settings/Profile')), [
        app,
        settings,
    ]);
    assert.deepEqual(Array.from(options.layout('dashboard')), [app]);
    await assert.rejects(options.resolve('missing'), /Page not found: missing/);
});
