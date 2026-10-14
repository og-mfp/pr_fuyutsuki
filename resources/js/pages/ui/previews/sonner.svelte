<script lang="ts">
    import { toast } from 'svelte-sonner';
    import { Button } from '@/components/ui/button';
</script>

<div class="flex flex-wrap gap-2">
    <Button onclick={() => toast('Example notification')}>Default</Button>
    <Button variant="warning" onclick={() => toast.warning('Review this before continuing')}>Warning</Button>
    <Button variant="danger" onclick={() => toast.error('Something went wrong')}>Danger</Button>
    <Button variant="success" onclick={() => toast.success('Changes saved')}>Success</Button>
    <Button variant="info" onclick={() => toast.info('Here is something useful')}>Info</Button>
</div>
