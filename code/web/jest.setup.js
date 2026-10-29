// Optional: configure or set up a testing framework before each test.
// If you delete this file, remove `setupFilesAfterEnv` from `jest.config.js`

// Used for __tests__/testing-library.js
// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// The Pino logger is mocked globally: unit tests never want real log output (Pino writes to stdout
// directly, so even `jest --silent` cannot mute it), and the mapping layer's skip-path rule --
// "log with the record id" -- is something tests assert on. `getLogger()` hands back one shared set
// of spies regardless of name; import `mockLogger` from `src/tests` to reach them. `clearMocks`
// (jest.config.js) resets their call history before every test.
jest.mock('./src/logger/logger', () => {
    const methods = { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn() };
    return { getLogger: () => methods };
});

// jsdom ships no IntersectionObserver. next/link falls back to requestIdleCallback to decide when
// to prefetch, which lands a state update after the test has finished and produces an act()
// warning in every test that renders a link. A no-op observer keeps that path quiet.
global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
        return [];
    }
};

// Nor a ResizeObserver, which useImageSizeCalculation constructs unconditionally. Without this
// every component measuring itself throws on render. It never fires: jsdom has no layout, so
// anything depending on measured sizes is not covered by these tests either way.
global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
};

/** Manual Mocks */
jest.mock('next-intl/middleware', () => jest.fn());
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    usePathname: jest.fn(() => '/'),
    // Returns an empty set rather than undefined: components reach this through next-intl's Link,
    // which calls the result right away, so a bare jest.fn() throws on render.
    useSearchParams: jest.fn(() => new URLSearchParams()),
    useServerInsertedHTML: jest.fn(),
    useParams: jest.fn()
}));
jest.mock('./src/middlewares/withAuthorization', () => ({ withAuthorization: jest.fn() }));

// heic-to decodes HEIC via a libheif WASM module in a Web Worker and is reached through
// src/utils/heic (ensureUploadableImage) at every image-upload entry point. Mock it globally as a
// boundary so component tests never load the real WASM package; the default isHeic -> false makes
// every non-HEIC fixture pass straight through unchanged. heic.test.ts overrides this per file.
jest.mock('heic-to/next', () => ({
    __esModule: true,
    isHeic: jest.fn(async () => false),
    heicTo: jest.fn()
}));

// next-auth session mock

// next-auth/react ships as ESM and is pulled into the module graph of any component that reaches the
// `src/components` barrel (e.g. MainAppHeader -> useSession). Mock it globally as a boundary so unit
// tests never load the real ESM package. useUser.test.ts overrides this with its own mock.
jest.mock('next-auth/react', () => ({
    __esModule: true,
    useSession: jest.fn(() => ({ data: null, status: 'unauthenticated' })),
    signIn: jest.fn(),
    signOut: jest.fn(),
    SessionProvider: ({ children }) => children
}));

const mockUser = {
    id: 7,
    email: 'alex.beispiel@example.org',
    firstname: 'Alex',
    lastname: 'Beispiel',
    username: 'AlexBeispiel123',
    password: 'password',
    createdAt: '2023-09-21T07:42:53.238Z',
    updatedAt: '2023-09-29T07:42:02.285Z',
    publishedAt: '2023-09-21T07:42:53.227Z'
};

jest.mock('./src/auth/authSession', () => ({
    getCurrentUserToken: jest.fn(() => 'token'),
    getCurrentUserId: jest.fn(() => String(mockUser.id)),
    requireCurrentUserToken: jest.fn(() => 'token'),
    getSessionOrApiToken: jest.fn(() => 'token'),
    NotAuthenticatedError: class NotAuthenticatedError extends Error {}
}));

jest.mock('./src/auth/logout', () => ({
    logout: jest.fn()
}));

// Shapes must match the real hooks in src/hooks/useUser.ts: useUser returns { user },
// useCurrentUser returns { user, status }, and useIsSessionExpired returns a checker function
// that is evaluated at call time.
jest.mock('./src/hooks/useUser', () => {
    return {
        __esModule: true,
        useUserId: jest.fn(() => {
            return mockUser.id;
        }),
        useUser: jest.fn(() => {
            return { user: mockUser };
        }),
        useCurrentUser: jest.fn(() => {
            return { user: mockUser, status: 'authenticated' };
        }),
        useIsSessionExpired: jest.fn(() => {
            return () => false;
        })
    };
});
