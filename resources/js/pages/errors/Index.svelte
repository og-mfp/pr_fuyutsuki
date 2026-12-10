<script lang="ts">
    import CircleAlertIcon from '@lucide/svelte/icons/circle-alert';
    import '../../../css/error-page.css';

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

<main class="error-page">
    <section aria-labelledby="error-title" class="error-card">
        <div class="error-label">
            <div class="error-icon">
                <CircleAlertIcon aria-hidden="true" class="size-5" />
            </div>
            <span>Ovenoz · Request error</span>
        </div>
        <p class="error-status">ERROR {status}</p>
        {#if errorCode}<p class="error-code">{errorCode}</p>{/if}
        <h1 id="error-title" class="error-title">{heading}</h1>
        <p class="error-description">{description}</p>
        {#if referenceId}<p class="error-detail">Reference: <code>{referenceId}</code></p>{/if}
        <p class="error-notice">Please notify your administrator if the problem persists.</p>
    </section>
</main>
