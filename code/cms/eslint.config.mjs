import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import { flatConfigs as importFlatConfigs } from 'eslint-plugin-import-x';
import jestPlugin from 'eslint-plugin-jest';
import nodePlugin from 'eslint-plugin-n';
import promisePlugin from 'eslint-plugin-promise';
import securityPlugin from 'eslint-plugin-security';
import globals from 'globals';

export default [
    {
        // Strapi-generated, build artifacts, runtime, and dependencies
        ignores: [
            '.cache/**',
            '.strapi/**',
            '.tmp/**',
            'build/**',
            'dist/**',
            'coverage/**',
            'node_modules/**',
            'public/**',
            'types/**'
        ]
    },

    js.configs.recommended,
    nodePlugin.configs['flat/recommended-script'],
    promisePlugin.configs['flat/recommended'],
    securityPlugin.configs.recommended,
    importFlatConfigs.recommended,

    {
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'commonjs',
            globals: {
                ...globals.node,
                strapi: 'readonly'
            }
        },
        linterOptions: {
            reportUnusedDisableDirectives: 'error'
        },
        rules: {
            // ---------- Possible problems ----------
            'array-callback-return': 'error',
            'no-await-in-loop': 'off',
            'no-constant-binary-expression': 'error',
            'no-promise-executor-return': 'error',
            'no-self-compare': 'error',
            'no-template-curly-in-string': 'error',
            'no-unmodified-loop-condition': 'error',
            'no-unreachable-loop': 'error',
            'no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_',
                    ignoreRestSiblings: true
                }
            ],
            'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
            'require-atomic-updates': 'error',

            // ---------- Suggestions / strict code style ----------
            'consistent-return': 'error',
            curly: ['error', 'all'],
            'default-case-last': 'error',
            'default-param-last': 'error',
            'dot-notation': 'error',
            eqeqeq: ['error', 'always', { null: 'ignore' }],
            'guard-for-in': 'error',
            'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
            'no-else-return': ['error', { allowElseIf: false }],
            'no-implicit-coercion': 'error',
            'no-lonely-if': 'error',
            'no-multi-assign': 'error',
            'no-nested-ternary': 'error',
            'no-new-wrappers': 'error',
            'no-param-reassign': [
                'error',
                {
                    props: true,
                    // `plugin` belongs here for the same reason as `ctx`: extending a Strapi
                    // plugin means mutating the object it hands in — see
                    // src/extensions/users-permissions/strapi-server.js.
                    ignorePropertyModificationsFor: ['ctx', 'acc', 'state', 'req', 'res', 'plugin']
                }
            ],
            'no-return-assign': 'error',
            'no-sequences': 'error',
            'no-throw-literal': 'error',
            'no-unneeded-ternary': 'error',
            'no-useless-concat': 'error',
            'no-useless-rename': 'error',
            'no-useless-return': 'error',
            'no-var': 'error',
            'object-shorthand': 'error',
            'prefer-arrow-callback': 'error',
            'prefer-const': 'error',
            'prefer-object-spread': 'error',
            'prefer-template': 'error',
            radix: 'error',
            'require-await': 'error',
            'spaced-comment': ['error', 'always'],
            'symbol-description': 'error',
            yoda: 'error',

            // ---------- Node (eslint-plugin-n) ----------
            // engines.node = ">=22.0.0 <=24.x.x" picked up automatically
            'n/no-missing-require': 'off', // Strapi virtual modules / aliases
            'n/no-extraneous-require': 'off', // Strapi alias resolution
            'n/no-unpublished-require': 'off', // private app, not a published package
            'n/no-process-exit': 'error',

            // ---------- Promise ----------
            // async/await covers most of these; keep the ones that catch real bugs
            'promise/always-return': 'off',
            'promise/catch-or-return': 'off',
            'promise/no-nesting': 'warn',
            'promise/no-return-in-finally': 'warn',

            // ---------- Security ----------
            // Famous false-positive engine; keep it as warnings, drop the noisiest one
            'security/detect-object-injection': 'off',
            'security/detect-non-literal-fs-filename': 'warn',
            'security/detect-non-literal-regexp': 'warn',

            // ---------- Imports ----------
            'import-x/no-unresolved': 'off', // Strapi factories / aliases not statically resolvable
            'import-x/named': 'off', // same reason
            'import-x/no-duplicates': 'error',
            'import-x/no-self-import': 'error',
            'import-x/no-cycle': ['error', { maxDepth: 10 }],
            'import-x/no-useless-path-segments': 'error',
            'import-x/first': 'error',
            'import-x/newline-after-import': 'error',
            'import-x/order': [
                'error',
                {
                    groups: [
                        'builtin',
                        'external',
                        'internal',
                        ['parent', 'sibling', 'index'],
                        'object'
                    ],
                    'newlines-between': 'always',
                    alphabetize: { order: 'asc', caseInsensitive: true }
                }
            ]
        }
    },

    // ESM config files (this file, etc.) — parse as module, not commonjs
    {
        files: ['**/*.mjs'],
        languageOptions: {
            sourceType: 'module'
        }
    },

    // Strapi admin panel entry: ESM, browser globals, JSX-capable bundle target
    {
        files: ['src/admin/**/*.{js,jsx}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: { ...globals.browser }
        }
    },

    // Tests: enable jest globals + jest plugin
    {
        files: [
            '**/*.test.js',
            '**/*.spec.js',
            '**/__tests__/**/*.js',
            'tests/**/*.js',
            'test/**/*.js'
        ],
        plugins: { jest: jestPlugin },
        languageOptions: {
            globals: { ...globals.jest }
        },
        rules: {
            ...jestPlugin.configs['flat/recommended'].rules,
            'jest/no-disabled-tests': 'warn',
            'jest/no-focused-tests': 'error',
            'jest/no-identical-title': 'error',
            'jest/prefer-to-have-length': 'warn',
            'jest/valid-expect': 'error',
            'no-console': 'off'
        }
    },

    /*
    Koa hands every request its own `ctx`, so assigning `ctx.status` and `ctx.body` after an
    `await` cannot race with anything -- the object is not shared. The rule cannot know that and
    flagged 17 such assignments in policies and controllers. Rewriting them to satisfy it would
    mean collecting the response in locals and assigning at the end, which makes the early-return
    guards in these handlers harder to read for no gain in safety.

    Deliberately scoped to the two places that answer requests, not switched off globally.
    */
    {
        files: ['src/policies/**/*.js', 'src/api/**/controllers/**/*.js'],
        rules: {
            'require-atomic-updates': 'off'
        }
    },

    // `src/admin/app.example.js` and its neighbour are Strapi's untouched templates -- inactive
    // (`.example`) and not our code to style.
    {
        files: ['src/admin/*.example.js'],
        rules: {
            'no-console': 'off'
        }
    },

    // Must be last: turn off rules that conflict with Prettier formatting
    prettierConfig
];
