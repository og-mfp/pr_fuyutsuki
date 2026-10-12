# Card

Use a card to group related content and actions. Import from `@/components/ui/card`.

```svelte
<script lang="ts">
    import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
    import { Button } from '@/components/ui/button';
</script>

<Card>
    <CardHeader>
        <CardTitle>Project</CardTitle>
        <CardDescription>Team settings</CardDescription>
    </CardHeader>
    <CardContent>Manage who can see this project.</CardContent>
    <CardFooter><Button>Manage access</Button></CardFooter>
</Card>
```

- `CardAction` places an action in the header alongside the title and description.
- Exports: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`, plus short part aliases.
