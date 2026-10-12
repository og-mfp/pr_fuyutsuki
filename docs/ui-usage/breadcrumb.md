# Breadcrumb

Use breadcrumbs to show a page's location in a hierarchy. Import from `@/components/ui/breadcrumb`.

```svelte
<script lang="ts">
    import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
</script>

<Breadcrumb>
    <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="/projects">Projects</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Overview</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
</Breadcrumb>
```

- Use `BreadcrumbLink` for ancestors and `BreadcrumbPage` for the current page. `BreadcrumbEllipsis` represents omitted levels.
- `BreadcrumbLink` accepts a `child` snippet for an Inertia `Link`; see `@/components/Breadcrumbs.svelte` for the project pattern.
- Exports: `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`, plus short part aliases.
