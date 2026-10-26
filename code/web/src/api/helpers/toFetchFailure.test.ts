import { StrapiError } from '../../types/General';
import { toFetchFailure } from './toFetchFailure';

// Known bug magnet: a past regression collapsed every failure into `notFound`, so unreachable
// records (5xx, proxy error) rendered as "not found" pages. Only a 404 may become notFound; every
// other status must surface as `error`. This is the guard test that lock-down needs.

const strapiError = (overrides: Partial<StrapiError<unknown>> = {}): StrapiError<unknown> => ({
    status: 500,
    name: 'InternalServerError',
    message: 'Boom',
    ...overrides
});

describe('toFetchFailure', () => {
    it('maps a 404 to notFound and nothing else', () => {
        expect(toFetchFailure(strapiError({ status: 404 }))).toEqual({ notFound: true });
    });

    // 0 is requestToCMS' network failure.
    it.each([0, 400, 403, 500, 502])('keeps status %s as an error, never notFound', (status) => {
        const result = toFetchFailure(strapiError({ status, message: 'nope' }));
        expect(result.notFound).toBeUndefined();
        expect(result.error).toEqual({ message: 'nope', status, details: undefined });
    });

    it('passes string details through', () => {
        const result = toFetchFailure(strapiError({ status: 400, details: 'field required' }));
        expect(result.error?.details).toBe('field required');
    });

    it('drops non-string details', () => {
        const result = toFetchFailure(strapiError({ status: 400, details: { field: 'x' } }));
        expect(result.error?.details).toBeUndefined();
    });
});
