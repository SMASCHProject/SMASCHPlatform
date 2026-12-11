import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { SUMMARY_ATTACHMENT, type SummaryEntry } from './a11y-summary-reporter';
import { AUDIT_ROUTES, errorPageHeading } from './routes';

// Page-level accessibility audit across the public routes and the states the auth screens
// reach (see routes.ts for the scope and its deliberate limitations).
//
// For every route axe-core runs against the real browser DOM — the second tier that
// complements the component-level jest-axe checks (jsdom, which by design cannot cover
// colour contrast or whole-page landmark/heading structure).
//
// ALL violations end up in the JSON report under a11y-report/, but only "critical"/
// "serious" fail the test (and therefore the exit code), so the audit blocks only on
// critical signal gaps while still surfacing moderate/minor ones.

const REPORT_DIR = path.join(process.cwd(), 'a11y-report');
// Only these impact levels fail the test (and the exit code).
const BLOCKING_IMPACTS = ['critical', 'serious'] as const;
// These do NOT block, but are reported as warnings (CI log + HTML report) so they do not
// disappear unnoticed into summary.json (written by a11y-summary-reporter.ts).
const WARN_IMPACTS = ['moderate', 'minor'] as const;

test.beforeAll(() => {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
});

for (const route of AUDIT_ROUTES) {
    test(`a11y: ${route.name} (${route.path})`, async ({ page, baseURL }, testInfo) => {
        if (route.setup) {
            await page
                .context()
                .addCookies([{ name: 'hide_cookie', value: '1', url: baseURL ?? '' }]);
        }

        // 'domcontentloaded' (not 'load'/'networkidle'): the app prefetches links in the
        // background so the network never goes idle. That alone is not enough, though: pages
        // stream, and `main` can still be empty at this point -- hence the wait for `ready`.
        await page.goto(route.path, { waitUntil: 'domcontentloaded' });

        const errorPage = errorPageHeading(page);
        await expect(route.ready(page).or(errorPage).first()).toBeVisible();

        const rendersErrorPage = await errorPage.isVisible();
        if (rendersErrorPage) {
            expect(
                route.needsCms,
                `${route.path} rendered the error page instead of its screen`
            ).toBe(true);
            testInfo.annotations.push({
                type: 'a11y-error-page',
                description: `${route.path}: no CMS reachable, audited the error page instead`
            });
        } else {
            await route.setup?.(page);
        }

        const results = await new AxeBuilder({ page }).analyze();
        const { violations } = results;

        // Write the full axe report per route (all impact levels).
        fs.writeFileSync(
            path.join(REPORT_DIR, `${route.name}.json`),
            `${JSON.stringify(results, null, 2)}\n`
        );

        // Attach the report to the Playwright HTML report as well.
        await testInfo.attach(`axe-${route.name}.json`, {
            body: JSON.stringify(results, null, 2),
            contentType: 'application/json'
        });

        // Report non-blocking findings (moderate/minor) as a warning without failing the test.
        const nonBlocking = violations.filter(
            (v) =>
                v.impact != null && WARN_IMPACTS.includes(v.impact as (typeof WARN_IMPACTS)[number])
        );
        const findings = nonBlocking.map(
            (v) => `[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} element(s))`
        );
        if (findings.length > 0) {
            console.warn(`⚠ a11y (non-blocking) on ${route.path}:\n  ${findings.join('\n  ')}`);
            testInfo.annotations.push({
                type: 'a11y-warning',
                description: `${route.path}: ${findings.join(' | ')}`
            });
        }

        // Picked up by a11y-summary-reporter.ts for summary.json and the CI log summary.
        const countBy = (impact: string) => violations.filter((v) => v.impact === impact).length;
        const entry: SummaryEntry = {
            route: route.name,
            path: route.path,
            rendered: rendersErrorPage ? 'error-page' : 'screen',
            total: violations.length,
            critical: countBy('critical'),
            serious: countBy('serious'),
            moderate: countBy('moderate'),
            minor: countBy('minor'),
            warnings: findings
        };
        await testInfo.attach(SUMMARY_ATTACHMENT, {
            body: JSON.stringify(entry),
            contentType: 'application/json'
        });

        const blocking = violations.filter(
            (v) =>
                v.impact != null &&
                BLOCKING_IMPACTS.includes(v.impact as (typeof BLOCKING_IMPACTS)[number])
        );

        const message = blocking
            .map(
                (v) =>
                    `  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} element(s))\n    ${v.helpUrl}`
            )
            .join('\n');

        expect(blocking, `Critical/serious a11y violations on ${route.path}:\n${message}`).toEqual(
            []
        );
    });
}
