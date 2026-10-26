'use strict';

const { blockError } = require('./errors');
const { specOf, uidOf, pathTo } = require('./registry');

/**
 * Address resolution and locale correlation — the one place the "dangerously by index" logic of
 * the 15 services has been pulled together into.
 *
 * Two levels, two methods, and the difference is the point:
 *
 *   - **Block level: correlation by the block type's ordinal.** What is looked up is not the block
 *     at the same absolute position but the *nth block of its `__component`* in that locale. The
 *     `content` dynamic zone is localized, so differing sets of blocks per locale are a permitted
 *     state — and 27 of the 241 tab documents are in it. The
 *     absolute position misses there: in `Lessing goes VR_PPVR_2.2. Tandem_5lU`, position 5 holds
 *     a post board in de/en and a reflection question block in pl.
 *
 *   - **Inside a block: correlation by index.** Containers, sections and items carry no type
 *     marker to match a locale on, and Strapi gives localized components ids of their own. Only
 *     the position remains here — but it is verified rather than assumed.
 *
 * If the addressed node is missing in a locale, **that locale is skipped and reported**, matched
 * by name. Previously this ran through a filtered list that was then written using the unfiltered
 * index: one locale received another's block — content in the wrong language — and the last one
 * an `undefined` in its dynamic zone.
 */

/**
 * Normalises a component id. It arrives from `ctx.request.body` for 12 endpoints (number or
 * string) and from `ctx.request.query` for the three DELETE routes (always a string).
 *
 * This happens exactly once. The raw values do not exist beyond this boundary — which is why the
 * bug from `bb-pb-approve-post.js` cannot recur, where the lookup used `parseInt` and the
 * comparison further down used the unconverted value: the write succeeded and the response was a
 * 500 regardless.
 *
 * @param {number|string} raw
 * @param {string} label For the error message, e.g. 'containerId'.
 * @returns {number}
 */
const toId = (raw, label) => {
    if (raw === undefined || raw === null || raw === '') {
        throw blockError('IDS_INCOMPLETE', `MISSING_${label}`, { label });
    }
    const id = Number(raw);
    if (!Number.isInteger(id)) {
        throw blockError('INVALID_ID', `INVALID_${label}`, { label, raw });
    }
    return id;
};

/** Follows the hops from a block. */
const descend = (block, hops) => hops.reduce((node, hop) => node?.[hop.field]?.[hop.index], block);

const indexById = (list, id, label) => {
    const index = (list ?? []).findIndex((item) => item?.id === id);
    if (index === -1) {
        throw blockError('NODE_NOT_FOUND', `NO_${label}_WITH_ID_${id}`, { label, id });
    }
    return index;
};

/**
 * @typedef {Object} Address
 * @property {string} uid
 * @property {number} blockIndex   Position of the block in the main locale.
 * @property {number} blockOrdinal The block is the nth of its type (zero-based).
 * @property {Array<{field: string, index: number}>} hops Path down to the field's owner.
 * @property {string} fieldName    The field being mutated.
 * @property {number|null} itemIndex Position of the addressed item, or null.
 * @property {string} ownerLevel
 */

/**
 * Resolves the address in the main locale. Throws before anything is written.
 *
 * @param {Object} args
 * @param {Object} args.tab       The tab as read (main locale).
 * @param {string} args.block     Block type, UID or short key.
 * @param {string} args.into      The field being mutated.
 * @param {Object} args.ids       Raw ids from the request.
 * @param {boolean} args.needsItem Whether the operation addresses a single item.
 * @returns {Address}
 */
const resolveAddress = ({ tab, block, into, ids, needsItem }) => {
    const spec = specOf(block);
    const uid = uidOf(block);
    const { hops: hopSpecs, field, owner } = pathTo(block, into);

    const content = tab?.content ?? [];
    const blockId = toId(ids?.[spec.idParam], spec.idParam);
    const blockIndex = content.findIndex(
        (candidate) => candidate?.id === blockId && candidate?.__component === uid
    );
    if (blockIndex === -1) {
        throw blockError('NODE_NOT_FOUND', `NO_BLOCK_WITH_ID_${blockId}`, { uid, id: blockId });
    }
    // How many blocks of the same type precede it? That is the anchor for the localizations.
    const blockOrdinal = content
        .slice(0, blockIndex)
        .filter((candidate) => candidate?.__component === uid).length;

    const hops = [];
    let node = content[blockIndex];
    for (const hopSpec of hopSpecs) {
        const index = indexById(
            node?.[hopSpec.field],
            toId(ids?.[hopSpec.idParam], hopSpec.idParam),
            hopSpec.field
        );
        hops.push({ field: hopSpec.field, index });
        node = node[hopSpec.field][index];
    }

    let itemIndex = null;
    if (needsItem) {
        if (!field.idParam) {
            throw blockError('UNKNOWN_FIELD', `FIELD_${into}_HAS_NO_ID_PARAM`, { into });
        }
        itemIndex = indexById(node?.[into], toId(ids?.[field.idParam], field.idParam), into);
    }

    return { uid, blockIndex, blockOrdinal, hops, fieldName: into, itemIndex, ownerLevel: owner };
};

/**
 * @typedef {Object} AlignedLocale
 * @property {string} locale
 * @property {Array<Object>} content   That locale's content array.
 * @property {number} blockIndex       Position of the correlated block in that locale.
 */

/**
 * Matches the addressed node in every localization.
 *
 * @param {Object} args
 * @param {Object} args.tab
 * @param {Address} args.address
 * @returns {{aligned: AlignedLocale[], skipped: Array<{locale: string, reason: string}>}}
 */
const alignLocalizations = ({ tab, address }) => {
    const aligned = [];
    const skipped = [];

    for (const localization of tab?.localizations ?? []) {
        const content = localization?.content ?? [];
        const locale = localization?.locale;

        // The nth block of the same type — not the block at the same position.
        const candidates = content
            .map((candidate, index) => ({ candidate, index }))
            .filter(({ candidate }) => candidate?.__component === address.uid);
        const match = candidates[address.blockOrdinal];

        if (!match) {
            skipped.push({ locale, reason: 'BLOCK_MISSING' });
            continue;
        }

        const owner = descend(match.candidate, address.hops);
        if (!owner) {
            skipped.push({ locale, reason: 'PATH_MISSING' });
            continue;
        }
        if (address.itemIndex !== null && !owner?.[address.fieldName]?.[address.itemIndex]) {
            skipped.push({ locale, reason: 'ITEM_MISSING' });
            continue;
        }
        aligned.push({ locale, content, blockIndex: match.index });
    }

    return { aligned, skipped };
};

module.exports = { toId, descend, resolveAddress, alignLocalizations };
