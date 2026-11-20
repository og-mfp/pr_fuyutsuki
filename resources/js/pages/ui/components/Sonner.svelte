<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Sonner", href: "/admin/ui/sonner" }] };
</script>

<script lang="ts">
    import { toast } from 'svelte-sonner';
    import { Button } from '@/components/ui/button';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { toast } from 'svelte-sonner';
    import { Button } from '@/components/ui/button';
<\x2fscript>

<div class="flex flex-wrap gap-3">
    <Button onclick={() => toast('Hello from the catalog')}>
        Default
    </Button><Button
        variant="outline"
        onclick={() => toast.success('Changes saved')}
    >
        Success
    </Button><Button
        variant="outline"
        onclick={() => toast.warning('Review your changes')}
    >
        Warning
    </Button><Button
        variant="outline"
        onclick={() => toast.info('More information')}
    >
        Information
    </Button><Button
        variant="destructive"
        onclick={() => toast.error('Example error')}
    >
        Error
    </Button>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Trigger each toast type. The application layout owns one toaster, synchronized with appearance settings."
>
    <div class="flex flex-wrap gap-3">
        <Button onclick={() => toast('Hello from the catalog')}>
            Default
        </Button><Button
            variant="outline"
            onclick={() => toast.success('Changes saved')}
        >
            Success
        </Button><Button
            variant="outline"
            onclick={() => toast.warning('Review your changes')}
        >
            Warning
        </Button><Button
            variant="outline"
            onclick={() => toast.info('More information')}
        >
            Information
        </Button><Button
            variant="destructive"
            onclick={() => toast.error('Example error')}
        >
            Error
        </Button>
    </div>
</Showcase>
