'use strict';

/**
 * pp-template router
 *
 * `POST /pp-template/newLocale` is an admin route, registered in src/index.js: a route in this
 * file is always content-api, and would hand template writes to every logged-in user once its
 * permission is ticked.
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::pp-template.pp-template');
