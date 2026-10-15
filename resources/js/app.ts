import { createInertiaApp } from '@inertiajs/svelte';
import type AppLayout from '@/layouts/AppLayout.svelte';
import { initializeFlashToast } from '@/lib/flash-toast';
import { initializeTheme } from '@/lib/theme.svelte';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const pages = import.meta.glob<{
    default: import('svelte').Component;
    layout?: unknown;
}>('./pages/**/*.svelte');
const layouts = new Map<string, (typeof AppLayout)[]>();

async function resolve(name: string) {
    const page = await pages[`./pages/${name}.svelte`]?.();

    if (!page) {
        throw new Error(`Page not found: ${name}`);
    }

    if (name === 'Welcome') {
        layouts.set(name, []);
    } else if (name.startsWith('auth/') || name.startsWith('setup/')) {
        layouts.set(name, [
            (await import('@/layouts/AuthLayout.svelte')).default,
        ]);
    } else if (name.startsWith('settings/')) {
        layouts.set(name, [
            (await import('@/layouts/AppLayout.svelte')).default,
            (await import('@/layouts/settings/Layout.svelte')).default,
        ]);
    } else {
        layouts.set(name, [
            (await import('@/layouts/AppLayout.svelte')).default,
        ]);
    }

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
