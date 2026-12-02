<script lang="ts">
    import type { HTMLInputAttributes, HTMLInputTypeAttribute } from 'svelte/elements';
    import * as Field from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
    import DatePickerInput from '@/components/shared/DatePickerInput.svelte';
    import { cn } from '@/lib/utils';

    type Props = Omit<HTMLInputAttributes, 'children' | 'id' | 'name' | 'type' | 'files'> & {
        name: string;
        label: string;
        id?: string;
        type?: Exclude<HTMLInputTypeAttribute, 'file'>;
        description?: string;
        error?: string;
        class?: string;
    };
    let { name, label, id = name, type = 'text', value = $bindable(''), description, error, class: className, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...inputProps }: Props = $props();
</script>

<Field.Field data-invalid={!!error} data-disabled={!!inputProps.disabled} class={cn(className)}>
    <Field.Label for={id}>{label}</Field.Label>
    {#if type === 'date' || type === 'datetime-local'}
        <DatePickerInput {id} {name} type={type as 'date' | 'datetime-local'} {label} bind:value {...inputProps} aria-invalid={!!error || invalid} aria-describedby={[describedBy, description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined} />
    {:else}
        <Input {id} {name} {type} {value} {...inputProps} aria-invalid={!!error || invalid} aria-describedby={[describedBy, description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined} />
    {/if}
    {#if description}<Field.Description id={`${id}-description`}>{description}</Field.Description>{/if}
    {#if error}<Field.Error id={`${id}-error`}>{error}</Field.Error>{/if}
</Field.Field>
