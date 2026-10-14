<script lang="ts">
    import { Toggle } from '@/components/ui/toggle';

    let pressed = $state(true);
</script>

<div class="flex flex-wrap items-center gap-2"><Toggle aria-label="Default toggle">Default</Toggle><Toggle aria-label="Outline toggle" variant="outline">Outline</Toggle><Toggle aria-label="Pressed toggle" bind:pressed>Pressed: {pressed ? 'on' : 'off'}</Toggle><Toggle aria-label="Small toggle" size="sm">Small</Toggle><Toggle aria-label="Large toggle" size="lg">Large</Toggle><Toggle aria-label="Disabled toggle" disabled>Disabled</Toggle></div>
