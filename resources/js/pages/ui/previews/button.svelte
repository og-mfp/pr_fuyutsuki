<script lang="ts">
    import { Button } from '@/components/ui/button';
</script>

<div class="flex flex-col gap-4">
    <div class="flex flex-wrap gap-2"><Button>Default</Button><Button variant="warning">Warning</Button><Button variant="danger">Danger</Button><Button variant="success">Success</Button><Button variant="info">Info</Button></div>
    <div class="flex flex-wrap gap-2"><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button><Button variant="link">Link</Button></div>
    <div class="flex flex-wrap items-center gap-2"><Button size="xs">Extra small</Button><Button size="sm">Small</Button><Button>Default</Button><Button size="lg">Large</Button><Button disabled>Disabled</Button></div>
</div>
