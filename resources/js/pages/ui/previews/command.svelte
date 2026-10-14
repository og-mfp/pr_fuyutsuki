<script lang="ts">
    import * as Command from '@/components/ui/command';
</script>

<Command.Root class="max-w-sm rounded-lg border"><Command.Input placeholder="Search commands" /><Command.List><Command.Empty>No results.</Command.Empty><Command.Group heading="Suggestions"><Command.Item value="profile">Profile</Command.Item><Command.Item value="settings">Settings</Command.Item></Command.Group></Command.List></Command.Root>
