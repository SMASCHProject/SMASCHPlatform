const { isAllowedContentApiType } = require('../../../../src/features/uploads/upload-types');

describe('isAllowedContentApiType', () => {
    it.each([
        'image/png',
        'video/mp4',
        'audio/mpeg',
        'application/pdf',
        'text/csv',
        'IMAGE/JPEG',
        'text/plain; charset=utf-8'
    ])('allows %s', (mime) => expect(isAllowedContentApiType(mime)).toBe(true));

    // The deny list wins over `image/*`.
    it.each([
        'image/svg+xml',
        'Image/SVG+XML',
        'text/html; charset=utf-8',
        'application/zip',
        'application/x-msdownload',
        ''
    ])('denies %s', (mime) => expect(isAllowedContentApiType(mime)).toBe(false));
});
