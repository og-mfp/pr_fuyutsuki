<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Message Scroller", href: "/admin/ui/message-scroller" }] };
</script>

<script lang="ts">
    import * as MessageScroller from '@/components/ui/message-scroller';
    import * as Bubble from '@/components/ui/bubble';
    import { Button } from '@/components/ui/button';
    let messages = $state(
        Array.from({ length: 15 }, (_, i) => ({
            id: String(i),
            text: 'Message ' + (i + 1),
        })),
    );

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as MessageScroller from '@/components/ui/message-scroller';
    import * as Bubble from '@/components/ui/bubble';
    import { Button } from '@/components/ui/button';
    let messages = $state(
        Array.from({ length: 15 }, (_, i) => ({
            id: String(i),
            text: 'Message ' + (i + 1),
        })),
    );
<\x2fscript>

<div class="flex flex-col gap-4">
    <div class="h-64 rounded-lg border">
        <MessageScroller.Provider>
            <MessageScroller.Root>
                <MessageScroller.Viewport aria-label="Conversation">
                    <MessageScroller.Content>
                        {#each messages as message (message.id)}<MessageScroller.Item
                                messageId={message.id}
                            >
                                <Bubble.Root variant="secondary">
                                    <Bubble.Content>
                                        {message.text}
                                    </Bubble.Content>
                                </Bubble.Root>
                            </MessageScroller.Item>{/each}
                    </MessageScroller.Content>
                </MessageScroller.Viewport><MessageScroller.Button />
            </MessageScroller.Root>
        </MessageScroller.Provider>
    </div>
    <Button
        variant="outline"
        onclick={() =>
            (messages = [
                ...messages,
                {
                    id: String(messages.length),
                    text: 'New message ' + (messages.length + 1),
                },
            ])}
    >
        Add message
    </Button>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-col gap-4">
        <div class="h-64 rounded-lg border">
            <MessageScroller.Provider>
                <MessageScroller.Root>
                    <MessageScroller.Viewport aria-label="Conversation">
                        <MessageScroller.Content>
                            {#each messages as message (message.id)}<MessageScroller.Item
                                    messageId={message.id}
                                >
                                    <Bubble.Root variant="secondary">
                                        <Bubble.Content>
                                            {message.text}
                                        </Bubble.Content>
                                    </Bubble.Root>
                                </MessageScroller.Item>{/each}
                        </MessageScroller.Content>
                    </MessageScroller.Viewport><MessageScroller.Button />
                </MessageScroller.Root>
            </MessageScroller.Provider>
        </div>
        <Button
            variant="outline"
            onclick={() =>
                (messages = [
                    ...messages,
                    {
                        id: String(messages.length),
                        text: 'New message ' + (messages.length + 1),
                    },
                ])}
        >
            Add message
        </Button>
    </div>
</Showcase>
