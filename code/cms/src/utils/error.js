module.exports = {
    createErrorResponse: (
        status = 422,
        message = 'Validation error',
        name = 'ValidationError'
    ) => ({
        data: null,
        error: {
            status,
            name,
            message
        }
    })
};
