const mockedFaqs = require('../seed/mock/faqs.json');
const mockedSchools = require('../seed/mock/schools.json');
const mockedInternalUsers = require('../seed/mock/users.json');
const contacts = require('../seed/static/contacts.json');
const imprint = require('../seed/static/imprint.json');
const languages = require('../seed/static/languages.json');
const privacy = require('../seed/static/privacy.json');
const subjects = require('../seed/static/subjects.json');

module.exports = {
    async seedDB({ strapi }) {
        const addMockData = process.env.ADD_MOCK_DATA === 'true';

        const insert = async (items, entityname, strapiID, withI18n) => {
            strapi.log.info(`Inserting ${entityname}...`);
            const currentCount = await strapi.query(strapiID).count();

            const hasNoEntries = currentCount === 0;
            // Create entries if they do not exist
            if (hasNoEntries) {
                for (let i = 0; i < items.length; i++) {
                    try {
                        if (withI18n) {
                            const defaultEntry = await strapi.documents(strapiID).create({
                                locale: 'de',
                                data: {
                                    ...items[i].de,
                                    publishedAt: new Date()
                                }
                            });

                            await Promise.all(
                                // Add other locales here
                                ['en'].map((locale) => {
                                    return strapi.documents(strapiID).update({
                                        documentId: defaultEntry.documentId,
                                        locale,
                                        data: {
                                            ...items[i][locale],
                                            publishedAt: new Date()
                                        }
                                    });
                                })
                            );
                        } else
                            await strapi.documents(strapiID).create({
                                data: {
                                    ...items[i],
                                    publishedAt: new Date()
                                }
                            });
                    } catch (e) {
                        strapi.log.error(
                            `Creating entity: ${entityname} with data: ${JSON.stringify(items[i])} failed with error: ${e.message}`
                        );
                        if (e.details?.errors) {
                            strapi.log.error(
                                { errors: e.details.errors },
                                `Validation details for ${entityname}`
                            );
                        }
                    }
                }
            }
        };

        const insertBasicData = async (items, entityname, withI18n) => {
            await insert(items, entityname, `api::${entityname}.${entityname}`, withI18n);
        };

        const insertUserData = async (items) => {
            await insert(items, 'User', `plugin::users-permissions.user`);
        };

        await insertBasicData(privacy, 'privacy-text', true);
        await insertBasicData(imprint, 'imprint-text', true);

        await insertBasicData(languages, 'language', true);
        await insertBasicData(subjects, 'subject', true);
        await insertBasicData(contacts, 'contact');

        if (addMockData) {
            await insertBasicData(mockedFaqs, 'faq', true);
            // Before the users: they reference the schools by id
            await insertBasicData(mockedSchools, 'school');
            await insertUserData(mockedInternalUsers);
        }
    }
};
