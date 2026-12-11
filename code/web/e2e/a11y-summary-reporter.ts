import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import fs from 'node:fs';
import path from 'node:path';

// Aggregates the per-route results of a11y.spec.ts into a11y-report/summary.json and the
// consolidated warning summary in the CI log.
//
// This has to be a reporter, not an afterAll in the spec: Playwright replaces the worker after
// every failed test, so module state in the spec only ever held the routes since the last
// failure -- and afterAll ran once per worker, overwriting the summary each time. A reporter
// lives in the main process and sees every test.

/** Name of the attachment each audit test carries its summary entry in. */
const SUMMARY_ATTACHMENT = 'a11y-summary';

type SummaryEntry = {
    route: string;
    path: string;
    // 'error-page' when a CMS-backed route could not load its data (see routes.ts `needsCms`).
    rendered: 'screen' | 'error-page';
    total: number;
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
    /** The non-blocking (moderate/minor) findings, one line each. */
    warnings: string[];
};

const REPORT_DIR = path.join(process.cwd(), 'a11y-report');

class A11ySummaryReporter implements Reporter {
    private readonly summary: SummaryEntry[] = [];

    onTestEnd(_test: TestCase, result: TestResult) {
        const attachment = result.attachments.find((a) => a.name === SUMMARY_ATTACHMENT);
        if (attachment?.body) {
            this.summary.push(JSON.parse(attachment.body.toString()) as SummaryEntry);
        }
    }

    onEnd(_result: FullResult) {
        fs.mkdirSync(REPORT_DIR, { recursive: true });
        fs.writeFileSync(
            path.join(REPORT_DIR, 'summary.json'),
            `${JSON.stringify(this.summary, null, 2)}\n`
        );

        const substituted = this.summary.filter((e) => e.rendered === 'error-page');
        if (substituted.length > 0) {
            console.warn(
                `\n⚠ a11y: no CMS reachable -- audited the error page instead of: ${substituted
                    .map((e) => e.path)
                    .join(', ')}`
            );
        }

        const withWarnings = this.summary.filter((e) => e.warnings.length > 0);
        if (withWarnings.length === 0) {
            console.log('\n✓ a11y: no moderate/minor warnings on the audited routes.');
            return;
        }
        const total = withWarnings.reduce((n, e) => n + e.warnings.length, 0);
        console.warn(
            `\n⚠ a11y warnings (non-blocking): ${total} finding(s) on ${withWarnings.length} page(s):`
        );
        for (const e of withWarnings) {
            console.warn(`  ${e.route} (${e.path}):\n    ${e.warnings.join('\n    ')}`);
        }
    }

    // The list reporter stays in charge of the terminal; this one only appends its summary.
    printsToStdio() {
        return false;
    }
}

export default A11ySummaryReporter;
export { SUMMARY_ATTACHMENT };
export type { SummaryEntry };
