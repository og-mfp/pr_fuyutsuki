import type { Component } from 'svelte';

// Feature-owned dashboard-widgets/<widget-id>.svelte files are bundled at build time.
// Server IDs select only from this fixed map; they never become import paths or HTML.
const modules = import.meta.glob<Component<{ data: unknown }>>(
    '/resources/js/components/features/*/dashboard-widgets/*.svelte',
    { eager: true, import: 'default' },
);

export const dashboardWidgetComponents: Record<
    string,
    Component<{ data: unknown }>
> = Object.create(null);
for (const [path, component] of Object.entries(modules)) {
    const id = path.slice(path.lastIndexOf('/') + 1, -'.svelte'.length);
    if (Object.hasOwn(dashboardWidgetComponents, id)) {
        throw new Error(`Duplicate dashboard widget component: ${id}`);
    }
    dashboardWidgetComponents[id] = component;
}
