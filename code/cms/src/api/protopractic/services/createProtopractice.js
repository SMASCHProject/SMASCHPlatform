const { errors } = require('@strapi/utils');

const { findUsersByIds } = require('../../../features/policies/user-lookups');
const { readRelationReplacement } = require('../../../features/relations/readRelationReplacement');
const { isRecordId } = require('../../../features/relations/recordIds');
const { findTakenUsernames } = require('../../pupil-group/services/findTakenUsernames');
const { createTabCopy } = require('../../tab/helpers/createCopyTab');
const { makeBlueprint } = require('../../tab/helpers/makeBlueprint');

const TEMPLATE_POPULATE = [
    'tabs',
    'tabs.subtabs',
    'localizations',
    'localizations.tabs',
    'localizations.tabs.subtabs'
];

// Default locale first, then the historical de->en->pl fallback: a template may be authored in
// one locale only, and the tab blueprint has to come from whichever locale carries it.
const TEMPLATE_LOCALE_FALLBACK = [undefined, 'en', 'pl'];

/**
 * Loads the pp-template by its locale-independent `documentId` — its tabs seed the tab blueprint.
 * The locale fallback stays: a template may be authored in one locale only.
 *
 * Reads the published version: the Document Service defaults to the draft, so saved but
 * unpublished edits would otherwise reach new protopractices while the web app still lists and
 * previews the published one.
 */
async function resolveTemplate({ documentId }) {
    for (const locale of TEMPLATE_LOCALE_FALLBACK) {
        const query = {
            populate: TEMPLATE_POPULATE,
            status: 'published',
            ...(locale ? { locale } : {})
        };
        const template = await strapi
            .documents('api::pp-template.pp-template')
            .findOne({ documentId, ...query });
        if (template) return template;
    }
    return null;
}

/**
 * The address each new group account's password recovery goes to, in the order of
 * `groupAccounts`. Read from the database, never from the body: a body `teacherEmail` let the
 * creator point an account at any address of their choosing (`createAccounts` in the pupil-group
 * controller closes the same hole).
 *
 * An account goes to the first owner who belongs to the account's school — the create modal makes
 * the first teacher of the tandem school the second owner for exactly this. Without such an
 * owner it goes to the caller, who is an owner by `can-create`.
 *
 * @param {Object} params
 * @param {unknown} params.owners - `base.owners` as sent
 * @param {Array<Object>} params.groupAccounts
 * @param {{ email?: string }} params.caller - `ctx.state.user`
 * @returns {Promise<Array<string>>}
 */
async function resolveRecoveryEmails({ owners, groupAccounts, caller }) {
    if (!caller?.email) {
        throw new errors.ValidationError('No caller email');
    }

    const ownerIds = readRelationReplacement(owners) ?? [];
    const ownerRows = await findUsersByIds(ownerIds, ['email']);
    // `findMany` does not keep the order of the ids, and "first owner" is what the rule promises.
    const orderedOwners = ownerIds
        .map((id) => ownerRows.find((owner) => isRecordId(owner, id)))
        .filter((owner) => owner?.email);

    return groupAccounts.map((groupAccount) => {
        const schoolId = readRelationReplacement(groupAccount.school)?.[0];
        const owner = orderedOwners.find(({ school }) => isRecordId(school, schoolId));
        return owner?.email ?? caller.email;
    });
}

/**
 * @param {Object} ppData - the request body
 * @param {Object} caller - `ctx.state.user`
 */
async function createProtopractice(ppData, caller) {
    if (ppData === undefined) return null;

    const { base, groupAccounts, template: templateDocumentId, templateIdentifier } = ppData;

    // `can-create` accepts `{ set: [...] }` and a plain id array alike. Read the members before
    // anything is written: failing further down would leave the group accounts and tab copies
    // behind without a protopractice.
    const memberIds = readRelationReplacement(base.members);
    if (!memberIds) {
        strapi.log.error(
            'createProtopractice: base.members is not a readable relation replacement'
        );
        throw new Error('INVALID_MEMBERS');
    }

    // Resolve the template before any group accounts are created: a missing or unknown template
    // must fail before the writes below, otherwise those accounts are left orphaned — created in
    // the database with no protopractice to attach them to.
    const template = await resolveTemplate({ documentId: templateDocumentId });

    if (template === null) {
        strapi.log.error(
            `createProtopractice: no pp-template found ` +
                `(documentId=${templateDocumentId ?? '-'}, identifier=${templateIdentifier ?? '-'})`
        );
        throw new Error('TEMPLATE_NOT_FOUND');
    }

    strapi.log.info(
        `createProtopractice: using template ${template.documentId} ` +
            `(identifier=${templateIdentifier ?? template.identifier ?? '-'})`
    );

    // Before anything is created: the accounts are added one by one below, and a taken name in
    // the middle used to leave the earlier ones created without a protopractice.
    const takenUsernames = await findTakenUsernames(
        groupAccounts.map(({ groupname }) => groupname)
    );
    if (takenUsernames.length > 0) {
        throw new errors.ValidationError('USERNAME_TAKEN', { usernames: takenUsernames });
    }

    const recoveryEmails = await resolveRecoveryEmails({
        owners: base.owners,
        groupAccounts,
        caller
    });

    const authenticatedUserRole = await strapi
        .query('plugin::users-permissions.role')
        .findOne({ where: { type: 'authenticated' } });

    // Create through the users-permissions service: it goes via the Document Service,
    // which hashes `password` attributes. The query engine writes the value verbatim,
    // which leaves the account unable to ever log in.
    const createdPupilAccounts = await Promise.all(
        groupAccounts.map((groupAccount, index) =>
            strapi.plugin('users-permissions').service('user').add({
                username: groupAccount.groupname,
                email: recoveryEmails[index],
                password: groupAccount.password,
                school: groupAccount.school,
                schoolEditRights: 'member',
                hasSeenWelcome: false,
                confirmed: true,
                provider: 'local',
                role: authenticatedUserRole.id,
                accountType: 'pupils_group'
            })
        )
    );

    const newPPTitle = base.title;

    // Create a blueprint of the template
    const stackedBluePrintTabs = await makeBlueprint(template);

    // Create new tabs and subtabs based on the blueprint
    const emptyPPTabs = await Promise.all(
        stackedBluePrintTabs.map(async (blueprintTab) => {
            // Create new subtabs based on the blueprint subtabs
            const copiedSubtabs = await Promise.all(
                blueprintTab.subtabs.map(
                    // cloning subtabs (without subsubtabs ofc)
                    async (blueprintSubtab) => await createTabCopy(blueprintSubtab, [], newPPTitle)
                )
            );

            // Create a new tab based on the blueprint tab and assign the copied subtabs
            const copiedSubtabIds = copiedSubtabs?.map(({ documentId }) => documentId);

            // cloning main tabs, with relation to the created subtabs
            const newTab = await createTabCopy(blueprintTab, copiedSubtabIds, newPPTitle);

            return newTab;
        })
    );

    // Returning nothing here made the controller answer `ctx.send(undefined)` — an empty 2xx for a
    // protopractice that was never created, while the group accounts above already exist.
    // `createTabCopy` answers with null when a copy fails, and a protopractice missing a tab is
    // just as unusable, so both cases surface as an error the controller turns into a 500.
    if (emptyPPTabs.length === 0 || emptyPPTabs.some((tab) => !tab)) {
        strapi.log.error(
            `createProtopractice: copying tabs from template ${template?.documentId} failed ` +
                `(${emptyPPTabs.filter((tab) => !tab).length} of ${emptyPPTabs.length} empty)`
        );
        throw new Error('TAB_COPY_FAILED');
    }
    // Assign the new tabs to the newly created protopractice
    const createdProtopractice = await strapi.documents('api::protopractic.protopractic').create({
        data: {
            base: {
                title: base.title,
                schools: base.schools,
                // Add the relations to our new created pupil accounts
                members: {
                    set: [...memberIds, ...createdPupilAccounts.map(({ id }) => id)]
                },
                owners: base.owners
            },
            template: { connect: [template.documentId] },
            isFinished: false,
            tabs: {
                set: emptyPPTabs.map((tab) => tab.id)
            }
        },
        status: 'published',
        populate: ['tabs', 'tabs.subtabs', 'tabs.localizations']
    });

    return createdProtopractice;
}

module.exports = { createProtopractice, resolveRecoveryEmails, resolveTemplate };
