import { getLogger } from '../logger/logger';

type LoggerSpies = { error: jest.Mock; warn: jest.Mock; info: jest.Mock; debug: jest.Mock };

/**
 * Spies for the Pino logger, which `jest.setup.js` mocks globally. Call inside a test to assert on
 * what was logged, e.g.:
 *
 *   expect(mockLogger().error).toHaveBeenCalledWith(expect.objectContaining({ blockId: 9 }), expect.any(String));
 *
 * `getLogger` hands back one shared set of spies regardless of the name it is called with, so a
 * logger created at module-load time inside the unit under test is the same object this returns.
 * `clearMocks` (jest.config.js) resets the call history before every test -- no per-file
 * `jest.mock` and no manual `mockClear`.
 */
const mockLogger = (): LoggerSpies => getLogger('test') as unknown as LoggerSpies;

export { mockLogger };
