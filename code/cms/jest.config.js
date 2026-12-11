module.exports = {
    testPathIgnorePatterns: ['/node_modules/', '.tmp', '.cache'],
    testEnvironment: 'node',
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'lcov', 'cobertura'],
    reporters: ['default', ['jest-junit', { outputDirectory: '.', outputName: 'junit.xml' }]],
    collectCoverageFrom: [
        'src/**/*.js',
        '!src/admin/**',
        '!src/**/*.test.js',
        '!src/**/*.spec.js',
        '!src/index.js'
    ],
    coverageThreshold: {
        global: { branches: 0, functions: 0, lines: 0, statements: 0 }
    },
    setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1'
    }
};
