<script lang="ts">
    import CircleAlertIcon from '@lucide/svelte/icons/circle-alert';

    let { status }: { status: number } = $props();

    const errors: Record<number, [string, string]> = {
        400: ['Bad request', 'The request could not be understood.'],
        401: ['Sign in required', 'Please sign in to continue.'],
        403: ['Access denied', 'You do not have permission to view this page.'],
        404: ['Page not found', 'The page you requested could not be found.'],
        419: ['Page expired', 'Refresh the page and try again.'],
        429: ['Too many requests', 'Please wait a moment before trying again.'],
        500: ['Something went wrong', 'The request could not be completed. Please try again later.'],
        502: ['Service unavailable', 'The service is temporarily unavailable. Please try again later.'],
        503: ['Service unavailable', 'The service is temporarily unavailable. Please try again later.'],
        504: ['Request timed out', 'The service took too long to respond. Please try again later.'],
    };

    let [heading, description] = $derived(errors[status] ?? ['Request failed', 'The request could not be completed.']);
</script>

<svelte:head>
    <title>{status} — {heading}</title>
</svelte:head>

<main class="grid min-h-screen place-items-center p-6">
    <section class="max-w-lg space-y-3 text-center">
        <CircleAlertIcon aria-hidden="true" class="mx-auto size-10 text-muted-foreground" />
        <p class="text-sm font-semibold text-muted-foreground">Error {status}</p>
        <h1 class="text-2xl font-semibold">{heading}</h1>
        <p class="text-muted-foreground">{description}</p>
        <a href="/" class="underline underline-offset-4">Return to the home page</a>
    </section>
</main>
