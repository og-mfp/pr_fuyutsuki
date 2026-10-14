<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as DropdownMenu from '@/components/ui/dropdown-menu';
</script>

<DropdownMenu.Root><DropdownMenu.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open menu</Button>{/snippet}</DropdownMenu.Trigger><DropdownMenu.Content><DropdownMenu.Group><DropdownMenu.Item>Profile</DropdownMenu.Item><DropdownMenu.Item>Settings</DropdownMenu.Item></DropdownMenu.Group></DropdownMenu.Content></DropdownMenu.Root>
