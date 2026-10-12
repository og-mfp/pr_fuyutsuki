# Avatar

Use an avatar for a person or team image, with fallback text while the image is unavailable. Import from `@/components/ui/avatar`.

```svelte
<script lang="ts">
    import { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar';
</script>

<AvatarGroup>
    <Avatar size="sm">
        <AvatarImage src="/images/ada.png" alt="Ada" />
        <AvatarFallback>AD</AvatarFallback>
    </Avatar>
    <AvatarGroupCount>+3</AvatarGroupCount>
</AvatarGroup>
```

- `Avatar` sizes: `default`, `sm`, `lg`. `AvatarImage` needs meaningful `alt` text.
- `AvatarBadge` adds a small status marker inside an `Avatar`. `AvatarGroup` overlaps avatars; `AvatarGroupCount` shows remaining people.
- Exports: `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount`, plus `Root`, `Image`, `Fallback`, `Badge`, `Group`, `GroupCount` aliases.
- For app user data, `@/components/UserInfo.svelte` already composes an avatar, name, and optional email.
