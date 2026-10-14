<script lang="ts">
    import * as InputGroup from '@/components/ui/input-group';
</script>

<div class="flex max-w-md flex-col gap-3">
    <InputGroup.Root><InputGroup.Addon>https://</InputGroup.Addon><InputGroup.Input aria-label="Website" placeholder="example.com" /></InputGroup.Root>
    <InputGroup.Root><InputGroup.Input aria-label="Search" placeholder="Search" /><InputGroup.Addon align="inline-end">⌕</InputGroup.Addon></InputGroup.Root>
</div>
