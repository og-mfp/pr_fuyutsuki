import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './tests/Browser',
    workers: 1,
    use: {
        baseURL: 'http://127.0.0.1:8765',
        browserName: 'chromium',
        trace: 'retain-on-failure',
    },
    webServer: {
        command: 'php tests/Browser/serve.php',
        url: 'http://127.0.0.1:8765/login',
        reuseExistingServer: false,
        timeout: 60_000,
        stderr: 'ignore',
    },
});
