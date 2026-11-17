import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

async function loadResolver(
    pageLoaders,
    layoutLoaders,
    { currentComponent = '', authLayout = null, mainLayout = null } = {},
) {
    let source = await readFile(
        new URL('../../resources/js/app.ts', import.meta.url),
        'utf8',
    );
    source = source
        .replace(/^import[\s\S]*?from ['"][^'"]+['"];\n/gm, '')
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
    const window = {};
    window.self = window;
    window.top = window;
    window.matchMedia = () => ({ matches: false });
    vm.runInNewContext(js, {
        window,
        document: {
            querySelector: (selector) =>
                selector === '[data-auth-layout]' ? authLayout : mainLayout,
        },
        currentPage: { component: currentComponent },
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

test('fades the auth shell before resolving the authenticated layout', async () => {
    let resolved = false;
    let fadeStarted = false;
    let finishAnimation;
    const authLayout = {
        animate: () => {
            fadeStarted = true;
            return {
                finished: new Promise((resolve) => (finishAnimation = resolve)),
            };
        },
    };
    const appLayout = {};
    const pageModule = { default: {} };
    const options = await loadResolver(
        { './pages/dashboard.svelte': async () => pageModule },
        { 'AppLayout.svelte': async () => ({ default: appLayout }) },
        { currentComponent: 'auth/Login', authLayout },
    );

    const resolving = options.resolve('dashboard').then((component) => {
        resolved = true;
        return component;
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(fadeStarted, true);
    assert.equal(resolved, false);
    finishAnimation();
    assert.equal(await resolving, pageModule);
});

test('fades the main shell before resolving the auth layout', async () => {
    let finishAnimation;
    let fadeStarted = false;
    const mainLayout = {
        animate: () => {
            fadeStarted = true;
            return {
                finished: new Promise((resolve) => (finishAnimation = resolve)),
            };
        },
    };
    const options = await loadResolver(
        { './pages/auth/Login.svelte': async () => ({ default: {} }) },
        { 'AuthLayout.svelte': async () => ({ default: {} }) },
        { currentComponent: 'Dashboard', mainLayout },
    );

    const resolving = options.resolve('auth/Login');
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(fadeStarted, true);
    finishAnimation();
    assert.deepEqual(await resolving, { default: {} });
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
