<script module lang="ts">
    import { dashboard } from '@/routes';

    export const layout = {
        breadcrumbs: [
            {
                title: 'Dashboard',
                href: dashboard(),
            },
        ],
    };
</script>

<script lang="ts">
    import AppHead from '@/components/AppHead.svelte';
    import PlaceholderPattern from '@/components/PlaceholderPattern.svelte';
    import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
    import { Button } from '@/components/ui/button';
    import * as UI from '@/components/ui/empty';
</script>

<AppHead title="Dashboard" />

<div class="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
    <div class="grid auto-rows-min gap-4 md:grid-cols-3">
        <Card class="aspect-video">
            <CardHeader>
                <CardTitle>A little reminder</CardTitle>
            </CardHeader>
            <CardContent>Small steps add up. Take a moment to plan your next move.</CardContent>
        </Card>
        <div
            class="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border"
        >
            <Card>
                <CardContent>
                    <UI.Header>
                        <UI.Title>Empty card</UI.Title>
                        <UI.Description>Create what should this card displaying</UI.Description>
                    </UI.Header>
                    <UI.Content>
                        <Button>Create something</Button>
                    </UI.Content>
                </CardContent>
            </Card>
        </div>
        <div
            class="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border"
        >
            <PlaceholderPattern />
        </div>
    </div>
    <div
        class="relative min-h-screen flex-1 rounded-xl border border-sidebar-border/70 md:min-h-min dark:border-sidebar-border"
    >
        <PlaceholderPattern />
    </div>
</div>
