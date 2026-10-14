<script lang="ts">
    import Bell from '@lucide/svelte/icons/bell';
    import CircleCheck from '@lucide/svelte/icons/circle-check';
    import Info from '@lucide/svelte/icons/info';
    import OctagonX from '@lucide/svelte/icons/octagon-x';
    import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
    import * as Alert from '@/components/ui/alert';
</script>

<div class="grid gap-3 lg:grid-cols-2">
    <Alert.Root><Bell /><Alert.Title>Default</Alert.Title><Alert.Description>General information.</Alert.Description></Alert.Root>
    <Alert.Root variant="warning"><TriangleAlert /><Alert.Title>Warning</Alert.Title><Alert.Description>Review this before continuing.</Alert.Description></Alert.Root>
    <Alert.Root variant="danger"><OctagonX /><Alert.Title>Danger</Alert.Title><Alert.Description>Something went wrong.</Alert.Description></Alert.Root>
    <Alert.Root variant="success"><CircleCheck /><Alert.Title>Success</Alert.Title><Alert.Description>Your changes were saved.</Alert.Description></Alert.Root>
    <Alert.Root variant="info"><Info /><Alert.Title>Info</Alert.Title><Alert.Description>Here is something useful.</Alert.Description></Alert.Root>
</div>
