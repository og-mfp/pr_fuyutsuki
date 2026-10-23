<script lang="ts">
    import { Badge } from '@/components/ui/badge';
    import { cn } from '@/lib/utils';

    export type Status = 'active' | 'pending' | 'frozen' | 'inactive';
    type Props = { status: Status; label?: string; accessibleText?: string; class?: string };
    let { status, label, accessibleText, class: className }: Props = $props();
    const variants = { active: 'default', pending: 'secondary', frozen: 'destructive', inactive: 'outline' } as const;
</script>

<Badge variant={variants[status]} class={cn(className)} aria-label={accessibleText}>{label ?? status[0].toUpperCase() + status.slice(1)}</Badge>
