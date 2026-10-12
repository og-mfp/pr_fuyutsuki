# Typography

The official Typography category is a set of Tailwind styling examples. shadcn-svelte does not ship a typography component or default typography styles, so use semantic HTML and this project's existing font and color tokens.

```svelte
<section class="space-y-4">
    <h1 class="text-3xl font-semibold tracking-tight text-foreground">Project overview</h1>
    <p class="text-muted-foreground">A short summary of the current project.</p>
    <h2 class="text-xl font-semibold text-foreground">Recent work</h2>
    <ul class="list-inside list-disc text-foreground">
        <li>Reviewed access</li>
        <li>Updated settings</li>
    </ul>
</section>
```

Keep headings in logical order and use actual list/table elements for structured content. [Official Typography examples](https://www.shadcn-svelte.com/docs/components/typography).
