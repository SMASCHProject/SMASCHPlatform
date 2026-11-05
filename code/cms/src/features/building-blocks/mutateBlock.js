'use strict';

const { blockError } = require('./errors');
const { resolveAddress, alignLocalizations, descend } = require('./locate');
const { applyOp } = require('./refold');
const { specOf } = require('./registry');
const { documentsStore, responsePopulate } = require('./tabStore');

/**
 * Changes a field of a buildingblock in a tab — in the main locale and in every localization the
 * block appears in.
 *
 * The caller does not spell out the path to the node, only the field it mutates. The way there and
 * the ids required for it live in the registry. What comes back is that field's **owner**: the
 * section for `posts`, the post for `comments`, the container for `settings`. That way the response
 * level the frontend expects falls out of the structure instead of being a parameter one can set
 * wrongly.
 *
 * @param {Object} args
 * @param {string} args.tabId    documentId of the tab.
 * @param {string} [args.locale] Locale to address in. If absent, Strapi decides (default locale).
 *                               The main locale is always `tab.locale` from the read result, never
 *                               the value from the request.
 * @param {string} args.block    Block type, UID or short key ('bb-post-board').
 * @param {string} args.into     The field being mutated ('posts', 'settings', 'video').
 * @param {Object} args.ids      Raw ids from the request. Normalised here exactly once.
 * @param {import('./ops').Op} args.op
 * @param {(item: Object|undefined) => boolean} [args.authorize] Checks the addressed item of the
 *                               main locale, for a rule a policy cannot see (the author of a post).
 *                               Refusing throws FORBIDDEN before anything is written.
 * @param {import('./tabStore').TabStore} [args.store]
 *
 * @returns {Promise<Object>} The field's owner, read from the write result of the main locale.
 *
 * @throws {import('./errors').BlockError} IDS_INCOMPLETE, INVALID_ID (400); FORBIDDEN (403);
 *         TAB_NOT_FOUND, NODE_NOT_FOUND (404); LOCALIZED_WRITE_FAILED, RESULT_MISSING (500). Every
 *         check of the request runs **before** the first write.
 */
const mutateBlock = async ({
    tabId,
    locale,
    block,
    into,
    ids,
    op,
    authorize,
    store = documentsStore
}) => {
    const spec = specOf(block);

    if (!tabId) throw blockError('IDS_INCOMPLETE', 'MISSING_tabId');

    const tab = await store.read({ tabId, locale });
    if (!tab) throw blockError('TAB_NOT_FOUND', 'TAB_NOT_FOUND', { tabId, locale });

    // Throws while nothing has been written yet.
    const address = resolveAddress({ tab, block, into, ids, needsItem: op.needsItem });
    if (authorize) {
        const owner = descend(tab.content[address.blockIndex], address.hops);
        if (!authorize(owner?.[into]?.[address.itemIndex])) {
            throw blockError('FORBIDDEN', 'ITEM_NOT_ALLOWED_FOR_CALLER', { tabId, into });
        }
    }
    const { aligned, skipped } = alignLocalizations({ tab, address });

    if (skipped.length > 0) {
        // Not an error: the dynamic zone is localized, a locale is allowed not to have this block.
        // Such a locale used to be filtered out of a list and then written using the unfiltered
        // index — it received another language's block.
        strapi.log.warn(
            `mutateBlock: ${address.uid} (${into}) in tab ${tabId} is missing in ${skipped
                .map(({ locale: name, reason }) => `${name} (${reason})`)
                .join(', ')} — those locales are left unchanged`
        );
    }

    const populate = responsePopulate(block);

    const written = await store.runAtomically(async () => {
        const mainResult = await store.write({
            tabId,
            locale: tab.locale,
            content: applyOp({
                content: tab.content,
                blockIndex: address.blockIndex,
                address,
                op,
                spec
            }),
            populate
        });

        // Sequential, so that on failure it is clear which locales were already written. This used
        // to be a Promise.all with `.catch(console.error)`: a partial failure was logged, the
        // response stayed 200, and the locales drifted apart from then on.
        const done = [tab.locale];
        for (const entry of aligned) {
            try {
                await store.write({
                    tabId,
                    locale: entry.locale,
                    content: applyOp({
                        content: entry.content,
                        blockIndex: entry.blockIndex,
                        address,
                        op,
                        spec
                    })
                });
                done.push(entry.locale);
            } catch (cause) {
                throw blockError(
                    'LOCALIZED_WRITE_FAILED',
                    `WRITE_FAILED_FOR_LOCALE_${entry.locale}`,
                    { locale: entry.locale, written: done, cause: cause?.message }
                );
            }
        }
        return mainResult;
    });

    const updatedBlock = written?.content?.[address.blockIndex];
    if (updatedBlock?.__component !== address.uid) {
        throw blockError('RESULT_MISSING', 'BLOCK_MISSING_AFTER_WRITE', {
            uid: address.uid,
            blockIndex: address.blockIndex
        });
    }

    const owner = descend(updatedBlock, address.hops);
    if (!owner) {
        throw blockError(
            'RESULT_MISSING',
            `${address.ownerLevel.toUpperCase()}_MISSING_AFTER_WRITE`,
            { ownerLevel: address.ownerLevel }
        );
    }
    return owner;
};

module.exports = { mutateBlock };
