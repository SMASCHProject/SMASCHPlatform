'use strict';

/**
 * Strips what the content API treats as private (`private: true` attributes and every
 * `password` field) from an entry read through the Document Service or the query engine —
 * including related users nested in components and dynamic zones.
 *
 * Neither the Document Service nor `strapi.db.query` sanitize; only the content-API layer does,
 * and custom controllers bypass it. Anything a custom controller sends has to go through here.
 *
 * `auth` is optional. With it, Strapi additionally removes relations the caller may not read
 * (admin users, `createdBy`/`updatedBy`). Without it only the private-field pass runs, which is
 * what a service without request context needs.
 *
 * @param {Object|Array<Object>} entry
 * @param {string} uid Model uid, e.g. 'api::tab.tab'
 * @param {{ auth?: Object }} [options]
 * @returns {Promise<Object|Array<Object>>}
 */
const sanitizeOutput = (entry, uid, { auth } = {}) =>
    strapi.contentAPI.sanitize.output(entry, strapi.getModel(uid), { auth });

module.exports = { sanitizeOutput };
