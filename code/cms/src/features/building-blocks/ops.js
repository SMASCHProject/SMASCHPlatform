'use strict';

const { blockError } = require('./errors');

/**
 * The operations that can be applied to a field of a buildingblock.
 *
 * An op is a plain value: it describes what happens to the field value and whether it has to
 * address a single item to do so. It works exclusively through an item's **index**, never through
 * its id — because the same op then runs across every localization, where the components carry
 * ids of their own. Resolving id to index happens exactly once, in `locate.js`, against the main
 * locale.
 *
 * @typedef {Object} Op
 * @property {'append'|'patch'|'remove'|'set'} kind
 * @property {boolean} needsItem Whether the op addresses an item (and therefore needs an id).
 * @property {(value: any, itemIndex: number|null) => any} apply
 */

const asList = (value, kind) => {
    if (Array.isArray(value)) return value;
    // An unpopulated or empty list field comes back as undefined or null.
    if (value === undefined || value === null) return [];
    throw blockError('NODE_NOT_FOUND', `FIELD_IS_NOT_A_LIST_FOR_${kind}`, { kind });
};

/**
 * Appends an item to the list. The same item lands in every locale, which is why the caller has
 * to build it *before* the mutation: a `new Date()` per locale would produce a different
 * timestamp per language.
 *
 * @param {Object} item
 * @returns {Op}
 */
const append = (item) => ({
    kind: 'append',
    needsItem: false,
    apply: (value) => [...asList(value, 'append'), item]
});

/**
 * Overwrites fields of an item. The `id` survives in any case — without it Strapi would create a
 * new component and orphan the old one.
 *
 * @param {Object} patch
 * @returns {Op}
 */
const patch = (patch) => ({
    kind: 'patch',
    needsItem: true,
    apply: (value, itemIndex) =>
        asList(value, 'patch').map((item, index) =>
            index === itemIndex ? { ...item, ...patch, id: item.id } : item
        )
});

/**
 * Removes an item. The main locale used to filter by id and the localizations by index — now
 * there is one way, and the index comes from the same resolution.
 *
 * @returns {Op}
 */
const remove = () => ({
    kind: 'remove',
    needsItem: true,
    apply: (value, itemIndex) => asList(value, 'remove').filter((_, index) => index !== itemIndex)
});

/**
 * Replaces the field value outright — for fields that are not lists (`settings`, `video`).
 *
 * @param {any} value
 * @returns {Op}
 */
const set = (value) => ({
    kind: 'set',
    needsItem: false,
    apply: () => value
});

module.exports = { append, patch, remove, set };
