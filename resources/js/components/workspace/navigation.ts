export type PaneIndex = 0 | 1;

export function paneIndexFor(id: unknown): PaneIndex | null {
    return id === 'workspace-pane-0' ? 0 : id === 'workspace-pane-1' ? 1 : null;
}

// Accept canonical local URLs only; never resolve protocol-relative URLs or
// silently normalize malformed persisted/message input into a different route.
export function localUrl(value: unknown, origin: string): string | null {
    if (
        typeof value !== 'string' ||
        !value.startsWith('/') ||
        value.startsWith('//') ||
        // oxlint-disable-next-line no-control-regex -- Reject controls in untrusted URL input.
        /[\\\s\u0000-\u001f\u007f]/u.test(value) ||
        /%(?![\da-f]{2})/iu.test(value)
    )
        return null;
    try {
        const url = new URL(value, origin);
        const path = url.pathname + url.search + url.hash;
        return url.origin === origin && path === value ? path : null;
    } catch {
        return null;
    }
}

export type PaneHistory = { entries: string[]; cursor: number };

export function recordNavigation(
    history: PaneHistory,
    path: string,
    target: number | null = null,
): PaneHistory {
    if (target !== null && history.entries[target] === path)
        return { ...history, cursor: target };
    if (history.entries[history.cursor] === path) return history;
    return {
        entries: [...history.entries.slice(0, history.cursor + 1), path],
        cursor: history.cursor + 1,
    };
}
