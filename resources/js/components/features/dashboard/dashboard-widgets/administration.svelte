<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
</script>

<p><Link class="underline" href="/admin">Open administration</Link></p>
{#if page.props.auth.user.groups.includes('owner')}<p><Link class="underline" href="/admin/maintenance">System Health & Maintenance</Link></p>{/if}
