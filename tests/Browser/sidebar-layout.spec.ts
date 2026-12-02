import { expect, test } from '@playwright/test';

test('sidebar state persists after reload and responds to the keyboard shortcut', async ({
    page,
}) => {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.waitForLoadState('networkidle');

    const sidebar = page.locator('[data-slot="sidebar"][data-state]');
    const groups = sidebar.locator(
        '[data-slot="sidebar-content"] [data-slot="sidebar-group"]',
    );
    await expect(groups).toHaveCount(2);
    await expect(groups.nth(0)).toContainText('Platform');
    await expect(groups.nth(1)).toContainText('System');
    await expect(
        groups.nth(1).getByRole('link', { name: 'Configuration' }),
    ).toBeVisible();
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');

    await page.keyboard.press('Control+b');
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
    await expect(
        page.getByRole('button', { name: 'RBAC', exact: true }),
    ).toBeVisible();
});

test('sidebar adapts to desktop, tablet, and mobile widths', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    const sidebar = page.locator('[data-slot="sidebar"][data-state]');
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
    await page.setViewportSize({ width: 900, height: 800 });
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    await page.setViewportSize({ width: 700, height: 800 });
    await expect(sidebar).toHaveCount(0);
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await expect(
        page.locator('[data-sidebar="sidebar"][data-mobile="true"]'),
    ).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
});

test('overflowing navigation titles slide and respect reduced motion', async ({
    page,
}) => {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    const link = page
        .locator('a[data-sidebar="menu-button"]')
        .filter({ hasText: /Dashboard|A very long navigation title/ });
    const text = link.locator('span > span');
    const label = link.locator('span.menu-label');
    await expect(label).toHaveCSS('mask-image', 'none');
    await expect(text).toHaveCSS('animation-name', 'none');
    await text.evaluate((element) => {
        element.textContent =
            'A very long navigation title that overflows the sidebar';
    });
    await expect(label).toHaveCSS('mask-image', /linear-gradient/);
    const startMask = await label.evaluate(
        (element) => getComputedStyle(element).maskImage,
    );
    expect(startMask).toMatch(/rgb\(0, 0, 0\).*rgba\(0, 0, 0, 0\)/);
    await page.mouse.move(0, 0);
    await expect(text).toHaveCSS('animation-name', 'none');
    await link.hover({ position: { x: 8, y: 8 } });
    await expect(text).toHaveCSS('animation-name', /slide/);
    await expect(text).toHaveCSS('animation-direction', 'normal');
    const speed = () =>
        text.evaluate((element) => {
            const style = getComputedStyle(element);
            return (
                parseFloat(style.getPropertyValue('--slide-distance')) /
                (parseFloat(style.animationDuration) - 3.5)
            );
        });
    await expect.poll(speed).toBeCloseTo(30, 1);
    const originalDuration = await text.evaluate((element) =>
        parseFloat(getComputedStyle(element).animationDuration),
    );
    await text.evaluate((element) => {
        element.textContent +=
            ' with more words to increase its length considerably';
    });
    await expect
        .poll(() =>
            text.evaluate((element) =>
                parseFloat(getComputedStyle(element).animationDuration),
            ),
        )
        .toBeGreaterThan(originalDuration);
    await expect.poll(speed).toBeCloseTo(30, 1);
    const positions = await text.evaluate((element) => {
        const animation = element.getAnimations()[0];
        const duration = Number(animation.effect!.getComputedTiming().duration);
        const distance = parseFloat(
            getComputedStyle(element).getPropertyValue('--slide-distance'),
        );
        animation.pause();
        const positionAt = (time: number) => {
            animation.currentTime = time;
            return new DOMMatrixReadOnly(getComputedStyle(element).transform)
                .m41;
        };
        return {
            distance,
            initial: positionAt(1400),
            moving: positionAt(1510),
            end: positionAt(duration - 2000),
            paused: positionAt(duration - 100),
            restart: positionAt(duration + 10),
        };
    });
    expect(positions.initial).toBeCloseTo(0, 1);
    expect(positions.moving).toBeCloseTo(-0.3, 1);
    expect(positions.end).toBeCloseTo(-positions.distance, 1);
    expect(positions.paused).toBeCloseTo(-positions.distance, 1);
    expect(positions.restart).toBeCloseTo(0, 1);
    const masks = await label.evaluate((element) => {
        const animation = element.getAnimations()[0];
        const duration = Number(animation.effect!.getComputedTiming().duration);
        animation.pause();
        const maskAt = (time: number) => {
            animation.currentTime = time;
            return getComputedStyle(element).maskImage;
        };
        return {
            start: maskAt(1000),
            middle: maskAt((duration - 500) / 2),
            end: maskAt(duration - 1000),
        };
    });
    expect(masks.start).toMatch(/rgb\(0, 0, 0\).*rgba\(0, 0, 0, 0\)/);
    expect(masks.middle).toMatch(/rgba\(0, 0, 0, 0\).*rgba\(0, 0, 0, 0\)/);
    expect(masks.end).toMatch(/rgba\(0, 0, 0, 0\).*rgb\(0, 0, 0\)/);
    await page.mouse.move(0, 0);
    await expect(text).toHaveCSS('animation-name', 'none');
    await link.hover();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(text).toHaveCSS('animation-name', 'none');
    await expect(label).toHaveCSS(
        'mask-image',
        /rgb\(0, 0, 0\).*rgba\(0, 0, 0, 0\)/,
    );
});

test('sidebar scroll area supports wheel and keyboard when navigation overflows', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 400 });
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    const viewport = page.locator(
        '[data-sidebar="content"] [data-slot="scroll-area-viewport"]',
    );
    await expect(viewport).toBeVisible();
    expect(
        await viewport.evaluate(
            (element) => element.scrollHeight > element.clientHeight,
        ),
    ).toBe(true);
    const topFade = page.locator('[data-test="sidebar-fade-top"]');
    const bottomFade = page.locator('[data-test="sidebar-fade-bottom"]');
    await expect(topFade).toHaveCSS('opacity', '0');
    await expect(bottomFade).toHaveCSS('opacity', '1');
    await viewport.hover();
    await page.mouse.wheel(0, 500);
    await expect
        .poll(() => viewport.evaluate((element) => element.scrollTop))
        .toBeGreaterThan(0);
    await expect(topFade).toHaveCSS('opacity', '1');
    await expect(bottomFade).toHaveCSS('opacity', '0');
    await viewport.focus();
    await page.keyboard.press('Home');
    await expect
        .poll(() => viewport.evaluate((element) => element.scrollTop))
        .toBe(0);
    await expect(topFade).toHaveCSS('opacity', '0');
    await expect(bottomFade).toHaveCSS('opacity', '1');
    await page.keyboard.press('End');
    await expect
        .poll(() => viewport.evaluate((element) => element.scrollTop))
        .toBeGreaterThan(0);
    await page.setViewportSize({ width: 1280, height: 1200 });
    await expect(topFade).toHaveCSS('opacity', '0');
    await expect(bottomFade).toHaveCSS('opacity', '0');
});

test('long app titles wrap inside the sidebar header', async ({ page }) => {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    const header = page.locator('[data-sidebar="header"]');
    const title = header.locator('a span');
    await title.evaluate((element) => {
        element.textContent =
            'A Very Long Application Title With UnbrokenNameThatMustAlsoWrap';
    });
    const dimensions = await title.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
            height: element.getBoundingClientRect().height,
            lineHeight: parseFloat(style.lineHeight),
            scrollWidth: element.scrollWidth,
            width: element.clientWidth,
        };
    });
    expect(dimensions.height).toBeGreaterThan(dimensions.lineHeight);
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await expect(
        page.locator('[data-slot="sidebar"][data-state]'),
    ).toHaveAttribute('data-state', 'collapsed');
    await expect(header.locator('a')).toBeVisible();
});

test('sidebar app name fades on collapse and respects reduced motion', async ({
    page,
}) => {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    const label = page.locator('[data-sidebar="header"] a > div').last();
    await expect(label).toHaveCSS('opacity', '1');
    await expect(label).toHaveCSS('transition-property', 'opacity');
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await expect(label).toHaveCSS('opacity', '0');
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await expect(label).toHaveCSS('opacity', '1');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(label).toHaveCSS('transition-property', 'all');
    await page.getByRole('button', { name: 'Toggle Sidebar' }).click();
    await expect(label).toHaveCSS('opacity', '0');
});

test('configuration save is at the top and the floating button returns to the top', async ({
    page,
}) => {
    await page.goto('/login');
    await page
        .getByLabel('Email', { exact: true })
        .fill('catalog@example.test');
    await page
        .getByLabel('Password', { exact: true })
        .fill('catalog-test-password');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/, { timeout: 20000 });
    await page.goto('/admin/configuration');

    const save = page.getByRole('button', {
        name: 'Save changes',
        exact: true,
    });
    const field = page.getByLabel('Application name');
    await expect(save).toBeDisabled();
    await expect(
        page
            .locator('header')
            .filter({
                has: page.getByRole('heading', {
                    name: 'Application configuration',
                }),
            })
            .getByRole('button', { name: 'Save changes' }),
    ).toBeVisible();
    expect((await save.boundingBox())!.y).toBeLessThan(
        (await field.boundingBox())!.y,
    );
    const top = page.getByRole('button', { name: 'Scroll to top' });
    await expect(top).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(top).toBeVisible();
    await top.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(top).toHaveCount(0);
});
