import { expect, test } from '@playwright/test';

test('auth transitions overlap outgoing and incoming panels without stacking their heights', async ({
    page,
}) => {
    await page.goto('/login');
    await expect(
        page.getByRole('button', { name: 'Login', exact: true }),
    ).toBeVisible();
    await page.evaluate(() => {
        const samples: { tops: number[]; height: number }[] = [];
        Object.assign(window, { authTransitionSamples: samples });
        function sample() {
            const container = document.querySelector(
                '[data-auth-layout] main > div',
            );
            if (container && container.children.length > 1) {
                samples.push({
                    tops: Array.from(
                        container.children,
                        (element) => (element as HTMLElement).offsetTop,
                    ),
                    height: container.getBoundingClientRect().height,
                });
            }
            requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
    });
    await page.getByRole('link', { name: 'Forgot your password?' }).click();
    await expect(
        page.getByRole('heading', { name: 'Forgot password' }),
    ).toBeVisible();
    await expect(
        page.locator('[data-auth-layout] main > div > div'),
    ).toHaveCount(1);
    const samples = await page.evaluate(
        () =>
            (
                window as unknown as {
                    authTransitionSamples: { tops: number[]; height: number }[];
                }
            ).authTransitionSamples,
    );
    expect(samples.length).toBeGreaterThan(0);
    for (const sample of samples) {
        expect(new Set(sample.tops).size, JSON.stringify(sample)).toBe(1);
    }
});
