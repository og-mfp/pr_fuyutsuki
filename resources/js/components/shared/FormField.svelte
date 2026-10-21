<script lang="ts">
    import type { Snippet } from 'svelte';
    import * as Field from '@/components/ui/field';

    let { id, label, description, error, control }: {
        id: string;
        label: string;
        description?: string;
        error?: string;
        control: Snippet<[{ id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }]>;
    } = $props();
</script>

<Field.Field data-invalid={!!error}>
    <Field.Label for={id}>{label}</Field.Label>
    {@render control({ id, 'aria-invalid': !!error, 'aria-describedby': [description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined })}
    {#if description}<Field.Description id={`${id}-description`}>{description}</Field.Description>{/if}
    {#if error}<Field.Error id={`${id}-error`}>{error}</Field.Error>{/if}
</Field.Field>
