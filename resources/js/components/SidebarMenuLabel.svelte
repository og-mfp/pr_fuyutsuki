<script lang="ts">
    let { title }: { title: string } = $props();
    let containerWidth = $state(0);
    let textWidth = $state(0);
    const overflow = $derived(Math.max(0, textWidth - containerWidth));
    const travelTime = $derived(overflow / 30);
</script>

<span
    class="menu-label"
    class:overflowing={overflow > 0}
    style:--slide-distance-value={overflow}
    style:--slide-duration={`${travelTime + 3.5}s`}
    style:--slide-start={`${(1.5 / (travelTime + 3.5)) * 100}%`}
    style:--slide-end={`${((travelTime + 1.5) / (travelTime + 3.5)) * 100}%`}
    bind:clientWidth={containerWidth}
>
    <span
        class:sliding={overflow > 0}
        style:--slide-distance={`${overflow}px`}
        bind:offsetWidth={textWidth}>{title}</span
    >
</span>

<style>
    .menu-label {
        display: block;
        min-width: 0;
        overflow: hidden;
        text-overflow: clip;
    }

    @property --sidebar-marquee-progress {
        syntax: '<number>';
        inherits: false;
        initial-value: 0;
    }

    .overflowing {
        mask-image: linear-gradient(to right,
            rgb(0 0 0 / clamp(0, calc(1 - var(--sidebar-marquee-progress) * var(--slide-distance-value)), 1)),
            black 8px, black calc(100% - 8px),
            rgb(0 0 0 / clamp(0, calc(1 - (1 - var(--sidebar-marquee-progress)) * var(--slide-distance-value)), 1)));
    }

    .menu-label > span {
        display: inline-block;
        white-space: nowrap;
    }

    @media (prefers-reduced-motion: no-preference) {
        :global([data-sidebar="menu-button"]:hover) .overflowing,
        :global([data-sidebar="menu-sub-button"]:hover) .overflowing {
            animation: fade-edges var(--slide-duration) linear(0, 0 var(--slide-start), 1 var(--slide-end), 1) infinite;
        }

        :global([data-sidebar="menu-button"]:hover) .sliding,
        :global([data-sidebar="menu-sub-button"]:hover) .sliding {
            animation: slide var(--slide-duration) linear(0, 0 var(--slide-start), 1 var(--slide-end), 1) infinite;
        }
    }

    @keyframes fade-edges {
        from { --sidebar-marquee-progress: 0; }
        to { --sidebar-marquee-progress: 1; }
    }

    @keyframes slide {
        from { transform: translateX(0); }
        to { transform: translateX(calc(-1 * var(--slide-distance))); }
    }
</style>
