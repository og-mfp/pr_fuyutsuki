<script lang="ts">
    import Eye from '@lucide/svelte/icons/eye';
    import EyeOff from '@lucide/svelte/icons/eye-off';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { cn } from '@/lib/utils';
    import type { ComponentProps } from 'svelte';

    let { class: className = '', ...rest }: ComponentProps<typeof Input> & { passwordrules?: string } = $props();

    let showPassword = $state(false);
</script>

<div class="relative">
    <Input
        type={showPassword ? 'text' : 'password'}
        class={cn('pr-10', className)}
        {...rest}
    />
    <Button
        type="button"
        variant="ghost"
        size="icon"
        onclick={() => (showPassword = !showPassword)}
        class="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 h-full rounded-l-none"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        aria-controls={rest.id}
        aria-pressed={showPassword}
        disabled={rest.disabled}
    >
        {#if showPassword}
            <EyeOff class="size-4" />
        {:else}
            <Eye class="size-4" />
        {/if}
    </Button>
</div>
