<script lang="ts">
    import CircleAlertIcon from '@lucide/svelte/icons/circle-alert';

    let { status, errorCode = null, referenceId = null }: { status: number; errorCode?: string | null; referenceId?: string | null } = $props();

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

<main class="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground">
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-muted/70 via-background to-background"></div>
    <section aria-labelledby="error-title" class="relative w-full max-w-xl rounded-2xl border bg-card/90 p-8 shadow-xl shadow-black/5 backdrop-blur-sm sm:p-12">
        <div class="mb-8 flex items-center gap-3">
            <div class="grid size-11 shrink-0 place-items-center rounded-xl border bg-muted text-muted-foreground">
                <CircleAlertIcon aria-hidden="true" class="size-5" />
            </div>
            <p class="text-sm font-medium text-muted-foreground">Ovenoz · Request error</p>
        </div>
        <p class="mb-3 font-mono text-sm tracking-widest text-muted-foreground">ERROR {status}</p>
        {#if errorCode}<p class="font-mono text-sm text-muted-foreground">{errorCode}</p>{/if}
        <h1 id="error-title" class="text-3xl font-semibold tracking-tight sm:text-4xl">{heading}</h1>
        <p class="mt-4 max-w-md leading-7 text-muted-foreground">{description}</p>
        {#if referenceId}<p class="mt-3 text-sm text-muted-foreground">Reference: <code>{referenceId}</code></p>{/if}
        <div class="mt-9 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center">
            <a href="/" class="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                Return to the home page
            </a>
            <button type="button" onclick={() => window.history.back()} class="inline-flex min-h-11 items-center justify-center rounded-lg border px-5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                Go back
            </button>
        </div>
    </section>
</main>
