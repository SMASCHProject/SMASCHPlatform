const nextJest = require('next/jest');

const createJestConfig = nextJest({
    dir: './'
});

const customJestConfig = {
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js', 'jest-canvas-mock'],
    testEnvironment: 'jest-environment-jsdom',
    // Clear mock call history (calls, instances, results) before every test, so the boundary mocks
    // in jest.setup.js do not bleed call counts between tests in the same file. Does not reset
    // implementations/return values -- those a test sets itself, in beforeEach where needed.
    clearMocks: true,
    // `import 'server-only'` throws outside a react-server context, which Jest is not. The
    // marker has no runtime role in tests, so map it to an empty module.
    moduleNameMapper: { '^server-only$': '<rootDir>/src/tests/serverOnlyStub.js' },
    // Playwright specs live in e2e/ and also match Jest's default *.spec.ts glob — keep
    // Jest out of that tree so it does not try to run @playwright/test files.
    testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/e2e/'],
    // github.com/jestjs/jest/issues/11607#issuecomment-899955497
    testTimeout: 20000,
    // In the CI container Node reports the *host* core count, so Jest's default (cores - 1)
    // spawns dozens of jsdom workers that starve each other. Transforming the ESM allowlist
    // per worker makes that heavier still — capping at 2 in CI avoids worker crashes.
    // Spread because Jest rejects an explicit `maxWorkers: undefined`.
    ...(process.env.CI ? { maxWorkers: 2 } : {})
};

// react-markdown, next-intl and franc-min ship as ESM-only, but Jest runs in CommonJS and ignores
// node_modules by default. We let SWC transform just these ESM families (keeping the rest of
// node_modules ignored, which is faster than transforming everything). next/jest forcibly sets
// transformIgnorePatterns, so we override it AFTER createJestConfig resolves.
//
// If any of these packages gains a new transitive ESM dependency on upgrade, a test may fail with
// "Unexpected token 'export'" / "Cannot use import statement" naming the untransformed package —
// add it here.
const esmPackages = [
    // next-intl (and use-intl / @formatjs) power useDictionary and are ESM-only
    'next-intl',
    'use-intl',
    '@formatjs/.*',
    'intl-messageformat',
    // franc-min language detection, reached via utils -> translate; ESM-only with its own tree
    'franc-min',
    'trigram-utils',
    'n-gram',
    'collapse-white-space',
    // react-markdown and its remark/rehype dependency tree
    'react-markdown',
    'unified',
    'bail',
    'is-plain-obj',
    'trough',
    'vfile.*',
    'unist-.*',
    'remark-.*',
    'rehype-.*',
    'mdast-.*',
    'micromark.*',
    'hast-.*',
    'hastscript',
    'property-information',
    'space-separated-tokens',
    'comma-separated-tokens',
    'html-void-elements',
    'html-url-attributes',
    'web-namespaces',
    'zwitch',
    'devlop',
    'trim-lines',
    'ccount',
    'escape-string-regexp',
    'markdown-table',
    'longest-streak',
    'estree-util-is-identifier-name',
    'parse5',
    'entities',
    'stringify-entities',
    'decode-named-character-reference',
    'character-entities.*',
    'character-reference-invalid',
    'is-decimal',
    'is-hexadecimal',
    'is-alphanumerical',
    'is-alphabetical'
];

module.exports = async () => {
    const config = await createJestConfig(customJestConfig)();
    config.transformIgnorePatterns = [
        `/node_modules/(?!(${esmPackages.join('|')})/)`,
        '^.+\\.module\\.(css|sass|scss)$'
    ];
    return config;
};
