const fs = require('fs');
const path = require('path');

const { validate } = require('@strapi/utils');

/**
 * `pp-template` and `language` keep the stock core controllers, so Strapi's own query validation
 * is all that stands between a caller and their relations. Strapi only checks that the role may
 * `find` a relation's target (`throw-restricted-relations`), and protopractics, tabs and schools
 * are all findable. Without `private`, `GET /pp-templates?populate[protopractics][populate]=tabs`
 * returned every protopractice with its tab content, and `GET /languages?populate[school]` any
 * school — both past the read scopes in the custom controllers. Runs Strapi's real validator over
 * our real schemas.
 */

const ROOT = path.join(__dirname, '../../..');
const readSchema = (api) =>
    JSON.parse(
        // Paths are built from the fixed names below, not from input.
        // eslint-disable-next-line security/detect-non-literal-fs-filename
        fs.readFileSync(path.join(ROOT, `src/api/${api}/content-types/${api}/schema.json`), 'utf8')
    );

const MODELS = new Map(
    ['pp-template', 'protopractic', 'tab', 'language', 'school'].map((api) => {
        const uid = `api::${api}.${api}`;
        return [uid, { uid, modelType: 'contentType', ...readSchema(api) }];
    })
);

const getModel = (uid) => MODELS.get(uid);
const { query: validateQuery } = validate.createAPIValidators({ getModel });

const TEMPLATE = getModel('api::pp-template.pp-template');
const LANGUAGE = getModel('api::language.language');

describe('relations closed to the content API', () => {
    // The private-attribute lookup reads `api.responses.privateAttributes` from the global.
    beforeEach(() => {
        global.strapi = { getModel, config: { get: (_, fallback) => fallback } };
    });

    afterEach(() => {
        delete global.strapi;
    });

    it.each([
        ['populate', { populate: { protopractics: { populate: ['tabs'] } } }],
        ['populate (array form)', { populate: ['protopractics'] }],
        ['filters', { filters: { protopractics: { isFinished: { $eq: true } } } }],
        ['sort', { sort: ['protopractics.isFinished'] }]
    ])('rejects pp-template.protopractics in %s', async (_, query) => {
        await expect(validateQuery(query, TEMPLATE)).rejects.toThrow('Invalid key protopractics');
    });

    it.each([
        ['populate', { populate: { school: { populate: ['members'] } } }],
        ['filters', { filters: { school: { name: { $eq: 'x' } } } }]
    ])('rejects language.school in %s', async (_, query) => {
        await expect(validateQuery(query, LANGUAGE)).rejects.toThrow('Invalid key school');
    });

    // The template preview and the PP creation flow populate the template tabs and filter by
    // `identifier` (`fetchProtopracticeTemplates.ts`).
    it('still accepts what the frontend sends for templates', async () => {
        await expect(
            validateQuery(
                { populate: ['tabs', 'tabs.subtabs'], filters: { identifier: 'ppvr' } },
                TEMPLATE
            )
        ).resolves.toBeUndefined();
    });
});
