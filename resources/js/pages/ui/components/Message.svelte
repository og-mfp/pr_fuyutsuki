<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Message", href: "/admin/ui/message" }] };
</script>

<script lang="ts">
    import * as Message from '@/components/ui/message';
    import * as Bubble from '@/components/ui/bubble';
    import * as Avatar from '@/components/ui/avatar';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Message from '@/components/ui/message';
    import * as Bubble from '@/components/ui/bubble';
    import * as Avatar from '@/components/ui/avatar';
<\x2fscript>

<div class="flex flex-col gap-4">
    <Message.Root>
        <Message.Avatar>
            <Avatar.Root><Avatar.Fallback>AD</Avatar.Fallback></Avatar.Root>
        </Message.Avatar><Message.Content>
            <Message.Header>Ada</Message.Header><Bubble.Root
                variant="secondary"
            >
                <Bubble.Content>Can you review this example?</Bubble.Content>
            </Bubble.Root><Message.Footer>10:30</Message.Footer>
        </Message.Content>
    </Message.Root><Message.Root align="end">
        <Message.Content>
            <Message.Header>You</Message.Header><Bubble.Root>
                <Bubble.Content>
                    Yes, the layout supports both directions.
                </Bubble.Content>
            </Bubble.Root>
        </Message.Content>
    </Message.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-col gap-4">
        <Message.Root>
            <Message.Avatar>
                <Avatar.Root><Avatar.Fallback>AD</Avatar.Fallback></Avatar.Root>
            </Message.Avatar><Message.Content>
                <Message.Header>Ada</Message.Header><Bubble.Root
                    variant="secondary"
                >
                    <Bubble.Content>
                        Can you review this example?
                    </Bubble.Content>
                </Bubble.Root><Message.Footer>10:30</Message.Footer>
            </Message.Content>
        </Message.Root><Message.Root align="end">
            <Message.Content>
                <Message.Header>You</Message.Header><Bubble.Root>
                    <Bubble.Content>
                        Yes, the layout supports both directions.
                    </Bubble.Content>
                </Bubble.Root>
            </Message.Content>
        </Message.Root>
    </div>
</Showcase>
