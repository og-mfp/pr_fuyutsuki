import { createInertiaApp } from '@inertiajs/svelte';
import type AppLayout from '@/layouts/AppLayout.svelte';
import { initializeFlashToast } from '@/lib/flash-toast';
import { initializeTheme } from '@/lib/theme.svelte';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const pages = import.meta.glob<{
    default: import('svelte').Component;
}>('./pages/**/*.svelte');
const layouts = new Map<string, (typeof AppLayout)[]>();

async function resolve(name: string) {
    const loadPage = pages[`./pages/${name}.svelte`];

    if (!loadPage) {
        throw new Error(`Page not found: ${name}`);
    }

    const layoutImports = name.startsWith('errors/')
        ? []
        : name.startsWith('auth/') || name.startsWith('setup/')
          ? [import('@/layouts/AuthLayout.svelte')]
          : name.startsWith('settings/')
            ? [
                  import('@/layouts/AppLayout.svelte'),
                  import('@/layouts/settings/Layout.svelte'),
              ]
            : [import('@/layouts/AppLayout.svelte')];

    const [page, loadedLayouts] = await Promise.all([
        loadPage(),
        Promise.all(layoutImports),
    ]);
    layouts.set(
        name,
        loadedLayouts.map((layout) => layout.default),
    );

    return page;
}

void createInertiaApp({
    resolve,
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => layouts.get(name) ?? null,
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on page load...
initializeTheme();

// This will listen for flash toast data from the server...
initializeFlashToast();
