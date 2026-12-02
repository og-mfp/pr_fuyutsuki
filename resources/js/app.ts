import {
    createInertiaApp,
    page as currentPage,
    router,
} from '@inertiajs/svelte';
import type AppLayout from '@/layouts/AppLayout.svelte';
import { localUrl, paneIndexFor } from '@/components/workspace/navigation';
import { initializeFlashToast } from '@/lib/flash-toast';
import { initializeTheme } from '@/lib/theme.svelte';
import { getInitials } from '@/lib/initials';

router.on('navigate', ({ detail: { page } }) => {
    const icon = document.querySelector<HTMLLinkElement>('#app-favicon');
    if (!icon) return;
    const initials = getInitials(page.props.name) || 'F';
    const text = initials.replace(
        /[&<>"']/g,
        (character) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&apos;',
            })[character] ?? character,
    );
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="#18181b"/><text x="20" y="21" text-anchor="middle" dominant-baseline="central" fill="white" font-family="sans-serif" font-weight="700" font-size="${Array.from(initials).length > 1 ? 21 : 28}">${text}</text></svg>`;
    const branding = page.props.branding as { favicon?: string } | undefined;
    icon.href =
        branding?.favicon || `data:image/svg+xml,${encodeURIComponent(svg)}`;
    icon.removeAttribute('type');
});

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const embedded = typeof window !== 'undefined' && window.self !== window.top;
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
            if (paneIndexFor(pane) === null) return;
            window.parent.postMessage(
                { type: 'workspace-pane-activate', pane },
                window.location.origin,
            );
        },
        true,
    );
    const reportLoading = () => {
        if (paneIndexFor(window.frameElement?.id) === null) return;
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
    const reportNavigation = () => {
        if (paneIndexFor(window.frameElement?.id) === null) return;
        const path = localUrl(
            window.location.pathname +
                window.location.search +
                window.location.hash,
            window.location.origin,
        );
        if (!path) return;
        window.parent.postMessage(
            {
                type: 'workspace-pane-navigation',
                pane: window.frameElement?.id,
                path,
                title: document.title,
                splitViewEnabled: (
                    currentPage.props.branding as
                        | { split_view_enabled?: boolean }
                        | undefined
                )?.split_view_enabled,
            },
            window.location.origin,
        );
    };
    // Replace visits skip `navigate`; rendered pages emit `success` or, when
    // validation errors are present, `error`. Both must update window history.
    router.on('success', reportNavigation);
    router.on('error', reportNavigation);
    router.on('navigate', () => {
        reportNavigation();
        queueMicrotask(reportNavigation);
    });
    window.addEventListener('hashchange', reportNavigation);
    window.addEventListener('message', (event: MessageEvent) => {
        const pane = window.frameElement?.id;
        if (
            event.origin !== window.location.origin ||
            event.source !== window.parent ||
            paneIndexFor(pane) === null ||
            event.data?.pane !== pane ||
            event.data?.type !== 'workspace-pane-visit'
        )
            return;
        const path = localUrl(event.data.path, window.location.origin);
        if (!path) return;
        // Explicit visits never traverse the browser's joint iframe history.
        router.visit(path, { replace: true });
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
                  ...(embedded
                      ? [
                            import('@/components/workspace/WorkspaceLayout.svelte'),
                        ]
                      : [import('@/layouts/AppLayout.svelte')]),
                  import('@/layouts/settings/Layout.svelte'),
              ]
            : embedded
              ? [import('@/components/workspace/WorkspaceLayout.svelte')]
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
