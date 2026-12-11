import markdown from '@eslint/markdown';
import { defineConfig, globalIgnores } from 'eslint/config';

import docs from './eslint-rules/docs/index.mjs';

// Documentation lint for the monorepo. The docs live under docs/; @eslint/markdown covers
// generic Markdown, and the smasch-docs plugin enforces the page format of
// this project (header, audience sections, topics, links; see eslint-rules/docs/rules/).
export default defineConfig([
    // Internal, unpublished working docs (also git-ignored) are not linted.
    globalIgnores(['docs/internal/**', 'docs/plans/**', 'docs/redaktion/**']),
    {
        files: ['docs/**/*.md'],
        plugins: { markdown },
        language: 'markdown/gfm',
        extends: ['markdown/recommended'],
        rules: {
            // GitHub alerts (> [!TIP] etc.) look like label references to the parser.
            'markdown/no-missing-label-refs': [
                'error',
                { allowLabels: ['!NOTE', '!TIP', '!IMPORTANT', '!WARNING', '!CAUTION'] }
            ]
        }
    },
    {
        files: ['docs/de/**/*.md', 'docs/en/**/*.md'],
        plugins: { docs },
        rules: {
            'docs/page-header': 'error',
            'docs/audience-sections': 'warn',
            'docs/topic-parts': 'error',
            'docs/details-block': 'error',
            'docs/no-broken-links': 'error',
            'docs/stale-page': ['warn', { maxAgeDays: 365 }],
            'docs/no-belittling-words': 'warn'
        }
    }
]);
