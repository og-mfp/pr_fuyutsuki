# Frontend component guide

This project uses Svelte 5, Inertia, Tailwind CSS 4, and local UI components.
Build pages from the components already under `resources/js/components` before
adding another dependency or duplicating a component.

## Start the frontend

Run Laravel and the asset server in separate terminals:

```bash
php artisan serve
npm run dev
```

Useful checks:

```bash
npm run types:check
npm run check
npm run build
```

Application code uses the `@/` alias for `resources/js/`:

```svelte
<script lang="ts">
    import Heading from '@/components/Heading.svelte';
    import { Button } from '@/components/ui/button';
</script>
```

## Create a page

Add pages under `resources/js/pages`. The page name passed by Laravel's
`Inertia::render()` must match the path relative to that directory.

```php
Route::get('/projects', fn () => Inertia::render('Projects/Index'))
    ->name('projects.index');
```

```svelte
<!-- resources/js/pages/Projects/Index.svelte -->
<script module lang="ts">
    import { index } from '@/routes/projects';

    export const layout = {
        breadcrumbs: [{ title: 'Projects', href: index() }],
    };
</script>

<script lang="ts">
    import AppHead from '@/components/AppHead.svelte';
    import Heading from '@/components/Heading.svelte';
    import { Button } from '@/components/ui/button';
</script>

<AppHead title="Projects" />

<div class="space-y-6 p-4">
    <Heading title="Projects" description="Manage your projects" />
    <Button>Create project</Button>
</div>
```

Layouts are selected automatically in `resources/js/app.ts`:

- `Welcome` has no layout.
- `auth/*` uses `AuthLayout`.
- `settings/*` uses `AppLayout` and the settings layout.
- Every other page uses `AppLayout` with the application sidebar.

The default application layout already renders the toast container. Do not add
another one inside a normal page.

## Core UI examples

### Buttons and links

`Button` variants are `default`, `secondary`, `ghost`, `destructive`,
`outline`, and `link`. Sizes are `default`, `sm`, `lg`, and `icon`.

```svelte
<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import Plus from '@lucide/svelte/icons/plus';
    import { Button } from '@/components/ui/button';
    import { create } from '@/routes/projects';
</script>

<Button variant="secondary">Cancel</Button>
<Button size="icon" aria-label="Add project"><Plus /></Button>

<Button asChild>
    {#snippet children(props)}
        <Link href={create()} class={props.class}>Create project</Link>
    {/snippet}
</Button>
```

Use `TextLink` for inline Inertia links:

```svelte
<TextLink href={create()}>Create a project</TextLink>
```

### Cards, badges, and alerts

```svelte
<script lang="ts">
    import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
    import { Badge } from '@/components/ui/badge';
    import {
        Card,
        CardContent,
        CardDescription,
        CardFooter,
        CardHeader,
        CardTitle,
    } from '@/components/ui/card';
</script>

<Card>
    <CardHeader>
        <CardTitle>Starter plan <Badge>Active</Badge></CardTitle>
        <CardDescription>For small teams.</CardDescription>
    </CardHeader>
    <CardContent>Plan details go here.</CardContent>
    <CardFooter>Footer actions go here.</CardFooter>
</Card>

<Alert variant="destructive">
    <AlertTitle>Unable to save</AlertTitle>
    <AlertDescription>Check the highlighted fields.</AlertDescription>
</Alert>
```

Badge variants are `default`, `secondary`, `destructive`, and `outline`.
Alert variants are `default` and `destructive`.

### Forms and validation

Use Inertia's `Form`, generated Wayfinder routes/actions, and the local form
components. The generated route and action files are under
`resources/js/routes` and `resources/js/actions`; do not edit them manually.

```svelte
<script lang="ts">
    import { Form } from '@inertiajs/svelte';
    import ProjectController from '@/actions/App/Http/Controllers/ProjectController';
    import InputError from '@/components/InputError.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { Spinner } from '@/components/ui/spinner';
</script>

<Form {...ProjectController.store.form()} class="space-y-4">
    {#snippet children({ errors, processing })}
        <div class="grid gap-2">
            <Label for="name">Name</Label>
            <Input id="name" name="name" required />
            <InputError message={errors.name} />
        </div>

        <Button type="submit" disabled={processing}>
            {#if processing}<Spinner />{/if}
            Save
        </Button>
    {/snippet}
</Form>
```

Available form controls:

- `Input` supports native input attributes and `bind:value`.
- `PasswordInput` adds an accessible show/hide control to `Input`.
- `Checkbox` supports `bind:checked`, `name`, and `value`.
- `Select` is composed from `Select`, `SelectTrigger`, `SelectContent`,
  `SelectItem`, `SelectLabel`, `SelectSeparator`, and grouping helpers.
- `InputOTP` is composed from `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, and
  `InputOTPSeparator`.
- `InputError` displays one field error; `AlertError` displays a list and
  removes duplicates.

Select example:

```svelte
<script lang="ts">
    import {
        Select,
        SelectContent,
        SelectItem,
        SelectTrigger,
    } from '@/components/ui/select';

    let status = $state('draft');
</script>

<Select bind:value={status} name="status">
    <SelectTrigger>{status === 'draft' ? 'Draft' : 'Published'}</SelectTrigger>
    <SelectContent>
        <SelectItem value="draft">Draft</SelectItem>
        <SelectItem value="published">Published</SelectItem>
    </SelectContent>
</Select>
```

### Dialogs and sheets

Use a dialog for a focused action and a sheet for side content. Both support
`bind:open`.

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
    import {
        Dialog,
        DialogContent,
        DialogDescription,
        DialogFooter,
        DialogTitle,
        DialogTrigger,
    } from '@/components/ui/dialog';

    let open = $state(false);
</script>

<Dialog bind:open>
    <DialogTrigger asChild>
        {#snippet children(props)}
            <Button {...props}>Open dialog</Button>
        {/snippet}
    </DialogTrigger>
    <DialogContent>
        <DialogTitle>Archive project?</DialogTitle>
        <DialogDescription>This can be reversed later.</DialogDescription>
        <DialogFooter>
            <Button variant="destructive">Archive</Button>
        </DialogFooter>
    </DialogContent>
</Dialog>
```

`Sheet` has the same composition pattern: `Sheet`, `SheetTrigger`,
`SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter`,
and `SheetClose`.

### Dropdowns and tooltips

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
    import {
        DropdownMenu,
        DropdownMenuContent,
        DropdownMenuItem,
        DropdownMenuTrigger,
    } from '@/components/ui/dropdown-menu';
    import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
</script>

<DropdownMenu>
    <DropdownMenuTrigger asChild>
        {#snippet children(props)}
            <Button variant="outline" {...props}>Actions</Button>
        {/snippet}
    </DropdownMenuTrigger>
    <DropdownMenuContent>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>Archive</DropdownMenuItem>
    </DropdownMenuContent>
</DropdownMenu>

<Tooltip>
    <TooltipTrigger>?</TooltipTrigger>
    <TooltipContent>More information</TooltipContent>
</Tooltip>
```

### Loading and empty states

Use `Spinner` inside an action already in progress. Use `Skeleton` when the
shape of loading content is known.

```svelte
<script lang="ts">
    import { Skeleton } from '@/components/ui/skeleton';
    import { Spinner } from '@/components/ui/spinner';
</script>

<Spinner class="size-4" />
<Skeleton class="h-20 w-full rounded-lg" />
```

## Available component catalog

Import each UI group from `@/components/ui/<group>`.

| Group             | Exports and purpose                                                      |
| ----------------- | ------------------------------------------------------------------------ |
| `alert`           | `Alert`, `AlertTitle`, `AlertDescription` for status messages            |
| `avatar`          | `Avatar`, `AvatarImage`, `AvatarFallback` for user images                |
| `badge`           | `Badge` for compact statuses or labels                                   |
| `breadcrumb`      | `Breadcrumb` and item/link/page/list/separator parts                     |
| `button`          | `Button` for buttons and `asChild` links                                 |
| `card`            | `Card` and header/title/description/content/action/footer parts          |
| `checkbox`        | `Checkbox` with bindable checked state                                   |
| `collapsible`     | `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`                |
| `dialog`          | Modal dialog root, trigger, content, title, description, footer, close   |
| `dropdown-menu`   | Menu root, trigger, content, group, label, item, separator               |
| `input`           | Styled native `Input`                                                    |
| `input-otp`       | One-time-code input, group, slots, and separator                         |
| `label`           | Styled native `Label`                                                    |
| `navigation-menu` | Navigation root, list, item, and link                                    |
| `select`          | Select root, trigger, content, items, groups, labels, separators         |
| `separator`       | Horizontal or vertical `Separator`                                       |
| `sheet`           | Side panel root, trigger, content, header/footer/title/description/close |
| `sidebar`         | Application sidebar provider, regions, menu parts, and trigger           |
| `skeleton`        | Placeholder for loading content                                          |
| `sonner`          | `Toaster`; already mounted by application layouts                        |
| `spinner`         | Animated loading indicator                                               |
| `tooltip`         | `Tooltip`, `TooltipTrigger`, `TooltipContent`                            |

Project-level components are imported directly, for example
`@/components/Heading.svelte`.

| Component            | Use                                                           |
| -------------------- | ------------------------------------------------------------- |
| `AppHead`            | Set the page title and optional extra `<svelte:head>` content |
| `Heading`            | Page/section heading; `variant="small"` for compact sections  |
| `InputError`         | Render one validation error                                   |
| `AlertError`         | Render a deduplicated error list                              |
| `PasswordInput`      | Password field with visibility toggle                         |
| `TextLink`           | Consistently styled Inertia link                              |
| `Breadcrumbs`        | Render a `BreadcrumbItem[]` list                              |
| `AppearanceTabs`     | Light, dark, and system theme selector                        |
| `UserInfo`           | User avatar, name, and optional email                         |
| `PlaceholderPattern` | Decorative placeholder used by the starter dashboard          |

The remaining `App*`, `Nav*`, `UserMenuContent`, sidebar, passkey, and
two-factor components implement the application shell or complete account
features. Reuse them through the existing layouts/settings pages; only import
them directly when modifying those features.

## Project conventions

- Use Svelte 5 runes: `$props()`, `$state()`, `$derived()`, and `$bindable()`.
- Use `class` props to extend components; classes are merged by the component.
- Use Lucide icons from direct paths such as
  `@lucide/svelte/icons/circle-plus`.
- Use generated Wayfinder routes instead of hard-coded internal URLs.
- Use Inertia `Link` for navigation and `Form` for server mutations.
- Prefer semantic HTML and always label icon-only buttons.
- Reuse color tokens such as `bg-background`, `text-foreground`,
  `text-muted-foreground`, and `border-border` so dark mode keeps working.
- Keep page-specific composition in `resources/js/pages`; only extract a
  component after it is reused or the page becomes difficult to read.

For working examples, start with `resources/js/pages/auth/Login.svelte` for
forms, `resources/js/pages/settings/Profile.svelte` for validation, and
`resources/js/layouts/app/AppSidebarLayout.svelte` for the application shell.
