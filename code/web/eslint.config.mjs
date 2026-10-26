import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import { defineConfig, globalIgnores } from 'eslint/config';

const SCRIPT_FILES = ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'];

const config = defineConfig([
    ...nextVitals,
    ...nextTypescript,
    {
        // jsx-a11y plugin is already registered by eslint-config-next; only apply the recommended rules.
        files: SCRIPT_FILES,
        rules: jsxA11y.flatConfigs.recommended.rules
    },
    {
        files: SCRIPT_FILES,
        rules: {
            '@typescript-eslint/no-unused-vars': [
                'warn',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_',
                    destructuredArrayIgnorePattern: '^_'
                }
            ],

            // Transitional: this repo was never linted before the flat-config migration.
            // The rules below report real findings, but fixing them changes render behaviour
            // and there is no test suite to catch regressions -- so they warn instead of
            // blocking `npm run check`. Track them down incrementally, do not silence them.
            // The two rules that indicate outright bugs -- react-hooks/rules-of-hooks and
            // react/jsx-key -- stay at 'error' and were fixed rather than downgraded.
            '@typescript-eslint/no-explicit-any': 'warn',
            'react-hooks/refs': 'warn',
            'react-hooks/set-state-in-effect': 'warn',
            'react-hooks/immutability': 'warn',
            'react-hooks/purity': 'warn',
            'react-hooks/preserve-manual-memoization': 'warn'
        }
    },
    {
        // Config and build scripts are CommonJS; `require` is correct there.
        files: ['**/*.js'],
        rules: {
            '@typescript-eslint/no-require-imports': 'off'
        }
    },
    globalIgnores([
        '.next/**',
        'out/**',
        'build/**',
        'next-env.d.ts',
        // Generated Playwright / a11y-audit output (report bundles are not source).
        'a11y-report/**',
        'playwright-report/**',
        'test-results/**',
        'blob-report/**'
    ])
]);

export default config;
