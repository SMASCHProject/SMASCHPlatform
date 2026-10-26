const { createErrorResponse } = require('../../../src/utils/error');

describe('createErrorResponse', () => {
    it('applies the documented defaults', () => {
        expect(createErrorResponse(undefined, 'something went wrong')).toEqual({
            data: null,
            error: {
                status: 422,
                name: 'ValidationError',
                message: 'something went wrong'
            }
        });
    });

    it('uses the given status and name', () => {
        expect(createErrorResponse(404, 'not here', 'NotFoundError')).toEqual({
            data: null,
            error: {
                status: 404,
                name: 'NotFoundError',
                message: 'not here'
            }
        });
    });

    it('always reports data as null so callers can branch on it', () => {
        expect(createErrorResponse(500, 'boom').data).toBeNull();
    });
});
