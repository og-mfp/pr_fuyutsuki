import { expect, test } from '@playwright/test';

test('cold login keeps unrelated feature code out of its initial JavaScript', async ({
    page,
}) => {
    await page.goto('/login');
    await expect(
        page.getByRole('button', { name: 'Login', exact: true }),
    ).toBeVisible();
    const scripts = await page.evaluate(() =>
        performance
            .getEntriesByType('resource')
            .filter(
                (entry): entry is PerformanceResourceTiming =>
                    entry instanceof PerformanceResourceTiming &&
                    new URL(entry.name).pathname.endsWith('.js'),
            )
            .map((entry) => ({
                path: new URL(entry.name).pathname,
                bytes: entry.decodedBodySize,
            })),
    );
    expect(scripts.length).toBeGreaterThan(0);
    expect(scripts.every((script) => script.bytes > 0)).toBe(true);
    // The previous forced icon group made login load every feature's icons
    // (386 KB total). Keep headroom above the route-scoped production build.
    expect(
        scripts.reduce((total, script) => total + script.bytes, 0),
    ).toBeLessThan(380_000);
    expect(scripts.map((script) => script.path).join('\n')).not.toMatch(
        /\/(?:app-icons|Chart|DataTable|calendar)[-.]/,
    );
});
