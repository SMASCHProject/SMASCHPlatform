// Detects `filters` and `sort` that reach into user rows beyond their id.
//
// A filter on a related user's column is an oracle on that column even when the column is
// stripped from the output: `filters[base][owners][email][$startsWith]=a` answers with or without
// rows, letter by letter. Sorting by it leaks the order. Below a user relation only `id` and
// `documentId` may therefore be named; the frontend never needs more.

const USER_UID = 'plugin::users-permissions.user';
const USER_KEYS = new Set(['id', 'documentId']);

const isObject = (value) => value !== null && typeof value === 'object';

/**
 * The attribute paths a `filters` value names, operators (`$and`, `$eq`, …) skipped.
 *
 * @param {unknown} filters
 * @param {Array<string>} [prefix]
 * @returns {Array<Array<string>>}
 */
function filterPaths(filters, prefix = []) {
    if (Array.isArray(filters)) {
        return filters.flatMap((entry) => filterPaths(entry, prefix));
    }
    if (!isObject(filters)) {
        return prefix.length > 0 ? [prefix] : [];
    }
    return Object.entries(filters).flatMap(([key, value]) =>
        key.startsWith('$') ? filterPaths(value, prefix) : filterPaths(value, [...prefix, key])
    );
}

/**
 * The attribute paths a `sort` value names: `'a.b:desc'`, comma lists, arrays and
 * `{ a: { b: 'desc' } }`.
 *
 * @param {unknown} sort
 * @param {Array<string>} [prefix]
 * @returns {Array<Array<string>>}
 */
function sortPaths(sort, prefix = []) {
    if (typeof sort === 'string') {
        if (prefix.length > 0) {
            return [prefix];
        }
        return sort
            .split(',')
            .map((entry) => entry.trim().split(':')[0])
            .filter(Boolean)
            .map((path) => path.split('.'));
    }
    if (Array.isArray(sort)) {
        return sort.flatMap((entry) => sortPaths(entry, prefix));
    }
    if (isObject(sort)) {
        return Object.entries(sort).flatMap(([key, value]) => sortPaths(value, [...prefix, key]));
    }
    return [];
}

/**
 * Whether following the path through the schema names a user column other than the id.
 *
 * @param {Array<string>} path
 * @param {string} uid - model the path starts at
 * @returns {boolean}
 */
function pathReachesUserField(path, uid) {
    let model = strapi.getModel(uid);

    for (const segment of path) {
        if (!model) {
            return false;
        }
        if (model.uid === USER_UID && !USER_KEYS.has(segment)) {
            return true;
        }
        const attribute = model.attributes[segment];
        if (attribute?.type === 'relation' && attribute.target) {
            model = strapi.getModel(attribute.target);
        } else if (attribute?.type === 'component') {
            model = strapi.getModel(attribute.component);
        } else {
            // A scalar, media, or a key Strapi's own query validation rejects.
            return false;
        }
    }
    return false;
}

/**
 * @param {Object} query - `ctx.query`
 * @param {string} uid - model the query runs against
 * @returns {boolean} true when `filters` or `sort` name a user column other than the id
 */
function queryReachesUserFields(query, uid) {
    return [...filterPaths(query?.filters), ...sortPaths(query?.sort)].some((path) =>
        pathReachesUserField(path, uid)
    );
}

module.exports = { filterPaths, sortPaths, pathReachesUserField, queryReachesUserFields };
