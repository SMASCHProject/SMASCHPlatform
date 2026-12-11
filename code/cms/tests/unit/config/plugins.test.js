const plugins = require('../../../config/plugins');
const { DENIED_TYPES } = require('../../../src/features/uploads/upload-types');

// The upload plugin reads `plugin::upload.security`, which is `upload.config.security` here.
describe('config/plugins upload security', () => {
    it('exposes the deny list where the upload plugin reads it', () => {
        expect(plugins.upload.config.security.deniedTypes).toEqual(DENIED_TYPES);
        expect(DENIED_TYPES).toEqual(expect.arrayContaining(['image/svg+xml', 'text/html']));
    });

    it('sets no global allow list, so admins can still upload documents', () => {
        expect(plugins.upload.config.security.allowedTypes).toBeUndefined();
    });
});
