'use strict';

const { copyTabToLocales } = require('../helpers/copyTabToLocales');

module.exports = {
    async copyToLocales(ctx) {
        const { documentId, sourceLocale } = ctx.request.body ?? {};
        if (!documentId || !sourceLocale) {
            ctx.badRequest('documentId and sourceLocale are required');
            return;
        }
        try {
            ctx.body = await copyTabToLocales({ documentId, sourceLocale });
        } catch (error) {
            strapi.log.error(`copyToLocales failed for ${documentId}: ${error?.message}`);
            ctx.throw(500, 'TAB_LOCALE_COPY_FAILED');
        }
    }
};
