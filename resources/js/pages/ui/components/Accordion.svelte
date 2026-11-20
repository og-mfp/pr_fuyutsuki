<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Accordion", href: "/admin/ui/accordion" }] };
</script>

<script lang="ts">
    import * as Accordion from '@/components/ui/accordion';
    import * as Card from '@/components/ui/card';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Accordion from '@/components/ui/accordion';
    import * as Card from '@/components/ui/card';
<\x2fscript>

<!-- Basic: only one item opens at a time. -->
<Accordion.Root type="single">
    <Accordion.Item value="account">
        <Accordion.Trigger>How do I update my account?</Accordion.Trigger>
        <Accordion.Content>Update your profile from account settings.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="billing">
        <Accordion.Trigger>Where can I view billing?</Accordion.Trigger>
        <Accordion.Content>Open Billing to view invoices and payment methods.</Accordion.Content>
    </Accordion.Item>
</Accordion.Root>

<!-- Multiple: several items can stay open. -->
<Accordion.Root type="multiple">
    <Accordion.Item value="email">
        <Accordion.Trigger>Email notifications</Accordion.Trigger>
        <Accordion.Content>Manage email notification preferences.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="security">
        <Accordion.Trigger>Security settings</Accordion.Trigger>
        <Accordion.Content>Manage passwords and trusted devices.</Accordion.Content>
    </Accordion.Item>
</Accordion.Root>

<!-- Disable one item without disabling the whole accordion. -->
<Accordion.Root type="single">
    <Accordion.Item value="available">
        <Accordion.Trigger>Available section</Accordion.Trigger>
        <Accordion.Content>This section can be opened.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="disabled" disabled>
        <Accordion.Trigger>Disabled section</Accordion.Trigger>
        <Accordion.Content>This section cannot be opened.</Accordion.Content>
    </Accordion.Item>
</Accordion.Root>

<!-- Add borders to the root and individual items. -->
<Accordion.Root type="single" class="rounded-lg border">
    <Accordion.Item value="billing" class="border-b px-4 last:border-b-0">
        <Accordion.Trigger>Billing</Accordion.Trigger>
        <Accordion.Content>Billing details.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="security" class="border-b px-4 last:border-b-0">
        <Accordion.Trigger>Security</Accordion.Trigger>
        <Accordion.Content>Security details.</Accordion.Content>
    </Accordion.Item>
</Accordion.Root>

<!-- Compose an accordion inside a Card. -->
<Card.Root class="max-w-lg">
    <Card.Header>
        <Card.Title>Subscription questions</Card.Title>
        <Card.Description>Plan and billing help.</Card.Description>
    </Card.Header>
    <Card.Content>
        <Accordion.Root type="single">
            <Accordion.Item value="plans">
                <Accordion.Trigger>Which plans are available?</Accordion.Trigger>
                <Accordion.Content>Compare plans in account settings.</Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="cancel">
                <Accordion.Trigger>How can I cancel?</Accordion.Trigger>
                <Accordion.Content>Manage your plan from Billing.</Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    </Card.Content>
</Card.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Accordion triggers support keyboard navigation and expose expanded state. Disabled item remains unavailable."
>
    <div class="flex flex-col gap-6">
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Basic · single</h2>
            <Accordion.Root type="single" class="max-w-lg">
                <Accordion.Item value="account">
                    <Accordion.Trigger>How do I update my account?</Accordion.Trigger>
                    <Accordion.Content>Update your profile from account settings.</Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="billing">
                    <Accordion.Trigger>Where can I view billing?</Accordion.Trigger>
                    <Accordion.Content>Open Billing to view invoices and payment methods.</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        </section>
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Multiple</h2>
            <Accordion.Root type="multiple" class="max-w-lg">
                <Accordion.Item value="email">
                    <Accordion.Trigger>Email notifications</Accordion.Trigger>
                    <Accordion.Content>Manage email notification preferences.</Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="security">
                    <Accordion.Trigger>Security settings</Accordion.Trigger>
                    <Accordion.Content>Manage passwords and trusted devices.</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        </section>
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Disabled item</h2>
            <Accordion.Root type="single" class="max-w-lg">
                <Accordion.Item value="available">
                    <Accordion.Trigger>Available section</Accordion.Trigger>
                    <Accordion.Content>This section can be opened.</Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="disabled" disabled>
                    <Accordion.Trigger>Disabled section</Accordion.Trigger>
                    <Accordion.Content>This section cannot be opened.</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        </section>
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Borders</h2>
            <Accordion.Root type="single" class="max-w-lg rounded-lg border">
                <Accordion.Item value="billing" class="border-b px-4 last:border-b-0">
                    <Accordion.Trigger>Billing</Accordion.Trigger>
                    <Accordion.Content>Billing details.</Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="security" class="border-b px-4 last:border-b-0">
                    <Accordion.Trigger>Security</Accordion.Trigger>
                    <Accordion.Content>Security details.</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        </section>
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Card</h2>
            <Card.Root class="max-w-lg">
                <Card.Header>
                    <Card.Title>Subscription questions</Card.Title>
                    <Card.Description>Plan and billing help.</Card.Description>
                </Card.Header>
                <Card.Content>
                    <Accordion.Root type="single">
                        <Accordion.Item value="plans">
                            <Accordion.Trigger>Which plans are available?</Accordion.Trigger>
                            <Accordion.Content>Compare plans in account settings.</Accordion.Content>
                        </Accordion.Item>
                        <Accordion.Item value="cancel">
                            <Accordion.Trigger>How can I cancel?</Accordion.Trigger>
                            <Accordion.Content>Manage your plan from Billing.</Accordion.Content>
                        </Accordion.Item>
                    </Accordion.Root>
                </Card.Content>
            </Card.Root>
        </section>
    </div>
</Showcase>
