'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

const { copyPPTemplateForNewLang } = require('../services/createLocalizations');

/**
 * pp-template controller
 */

module.exports = createCoreController('api::pp-template.pp-template', () => ({
    async newLocale(ctx) {
        await copyPPTemplateForNewLang(ctx.request.body)
            .then((updatedTemplate) => ctx.send(updatedTemplate))
            .catch((error) => {
                ctx.throw(500, error);
            });
    }
}));
