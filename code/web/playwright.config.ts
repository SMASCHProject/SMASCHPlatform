import { defineConfig, devices } from '@playwright/test';

// Page-level accessibility audit setup (see docs/de/10-entwicklung/testen.md and e2e/a11y.spec.ts).
// Checks the public routes with @axe-core/playwright against a real browser DOM — this
// complements the component-level jest-axe (jsdom), which deliberately cannot cover
// whole Server Component pages, colour contrast, or full-page landmark/heading structure.
//
// Prerequisite: the webServer below builds and starts the production app. In CI the app
// is served fresh; locally, if a dev/start server is already running on :3001 that one is
// reused (reuseExistingServer).
export default defineConfig({
    testDir: './e2e',
    testMatch: '**/*.spec.ts',
    // The audit checks the pages sequentially (more stable, deterministic reports).
    fullyParallel: false,
    workers: 1,
    reporter: [
        ['list'],
        ['html', { outputFolder: 'a11y-report/playwright', open: 'never' }],
        // Writes a11y-report/summary.json and the consolidated warning summary.
        ['./e2e/a11y-summary-reporter.ts']
    ],
    outputDir: 'a11y-report/test-results',
    use: {
        // The audit runs on smasch's dev/test port 3001. Prod runs on 3000 (Dockerfile
        // PORT env); the webServer below pins 3001 explicitly since `npm run start` is portless.
        baseURL: 'http://localhost:3001',
        // Pin the audited locale to the default (de). Otherwise Chromium's Accept-Language
        // (en) makes next-intl serve /en/… and the audit drifts by environment.
        locale: 'de-DE',
        trace: 'retain-on-failure'
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] }
        }
    ],
    webServer: {
        // Build + start the production app on 3001 for the audit. `npm run start` is portless
        // (prod binds 3000 via the Dockerfile PORT env), so the port is pinned here.
        // Locally an already running server on :3001 is reused.
        command: 'npm run build && npm run start -- -p 3001',
        url: 'http://localhost:3001',
        reuseExistingServer: !process.env.CI,
        // Generous: the command includes a full production build.
        timeout: 300_000
    }
});
