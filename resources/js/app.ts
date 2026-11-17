import {
    createInertiaApp,
    page as currentPage,
    router,
} from '@inertiajs/svelte';
import type AppLayout from '@/layouts/AppLayout.svelte';
import { initializeFlashToast } from '@/lib/flash-toast';
import { initializeTheme } from '@/lib/theme.svelte';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const embedded = window.self !== window.top;
const pages = import.meta.glob<{
    default: import('svelte').Component;
}>('./pages/**/*.svelte');
const layouts = new Map<string, (typeof AppLayout)[]>();

if (embedded) {
    let activeVisits = 0;
    window.addEventListener(
        'pointerdown',
        () => {
            const pane = window.frameElement?.id;
            if (!pane) return;
            window.parent.postMessage(
                { type: 'workspace-pane-activate', pane },
                window.location.origin,
            );
        },
        true,
    );
    const reportLoading = () => {
        window.parent.postMessage(
            {
                type: 'workspace-pane-loading',
                pane: window.frameElement?.id,
                loading: activeVisits > 0,
            },
            window.location.origin,
        );
    };
    router.on('start', () => {
        activeVisits += 1;
        reportLoading();
    });
    router.on('finish', () => {
        activeVisits = Math.max(0, activeVisits - 1);
        reportLoading();
    });
    router.on('navigate', (event) => {
        const url = new URL(event.detail.page.url, window.location.origin);
        window.parent.postMessage(
            {
                type: 'workspace-pane-navigation',
                pane: window.frameElement?.id,
                path: url.pathname,
                title: document.title,
            },
            window.location.origin,
        );
    });
}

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
                  ...(!embedded ? [import('@/layouts/AppLayout.svelte')] : []),
                  import('@/layouts/settings/Layout.svelte'),
              ]
            : embedded
              ? []
              : [import('@/layouts/AppLayout.svelte')];

    const [page, loadedLayouts] = await Promise.all([
        loadPage(),
        Promise.all(layoutImports),
    ]);

    const currentIsAuth =
        currentPage.component.startsWith('auth/') ||
        currentPage.component.startsWith('setup/');
    const targetIsAuth = name.startsWith('auth/') || name.startsWith('setup/');
    const exitSelector =
        currentIsAuth && !targetIsAuth && !name.startsWith('errors/')
            ? '[data-auth-layout]'
            : !currentIsAuth && targetIsAuth
              ? '[data-main-layout]'
              : null;

    if (typeof document !== 'undefined' && exitSelector) {
        const outgoingLayout = document.querySelector(exitSelector);
        if (outgoingLayout) {
            const duration = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches
                ? 0
                : 180;
            await outgoingLayout
                .animate([{ opacity: 1 }, { opacity: 0 }], {
                    duration,
                    easing: 'ease-out',
                })
                .finished.catch(() => {});
        }
    }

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
