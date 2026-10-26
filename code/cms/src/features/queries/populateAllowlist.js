// Reduces a caller-supplied `populate` to an allowlist of dot paths.
//
// The caller's shape is discarded: only the field names it mentions are read, and the result is
// re-emitted as a flat array of paths. Neither a wildcard nor a `filters`/`fields`/`sort` config
// nested inside `populate` survives, whichever of qs' shapes the query string produced. A filter
// inside `populate` narrows the populated rows, which is an oracle on their columns (for users:
// the email), and a wildcard would reach relations nobody reviewed.

const splitPaths = (value) =>
    value
        .split(',')
        .map((path) => path.trim())
        .filter(Boolean);

/**
 * Reads the dot paths a caller-supplied `populate` mentions, in whichever of qs' shapes it
 * arrives (string, array, object). Only field names are read; `filters`, `fields`, `sort` and
 * wildcards inside the object form are ignored, so nothing but a plain path reaches the stock
 * handler.
 *
 * @param {unknown} populate
 * @param {string} [prefix]
 * @returns {Array<string>}
 */
function requestedPaths(populate, prefix = '') {
    const withPrefix = (path) => (prefix ? `${prefix}.${path}` : path);

    if (typeof populate === 'string') {
        return splitPaths(populate).map(withPrefix);
    }
    if (Array.isArray(populate)) {
        return populate.flatMap((entry) => requestedPaths(entry, prefix));
    }
    if (populate && typeof populate === 'object') {
        return Object.entries(populate).flatMap(([key, value]) => {
            const path = withPrefix(key);
            const nested =
                value && typeof value === 'object' && !Array.isArray(value) ? value.populate : null;
            // `{ key: { populate: ... } }` names children in any of the shapes above (a nested
            // `'*'` becomes `key.*`, which no allowlist contains); `true`, `'*'` or a config
            // without `populate` name the key alone.
            return nested ? [path, ...requestedPaths(nested, path)] : [path];
        });
    }
    return [];
}

/**
 * @param {unknown} populate
 * @param {Array<string>} allowlist
 * @returns {Array<string>|undefined} undefined when nothing allowlisted was requested
 */
function allowlistPopulate(populate, allowlist) {
    const requested = new Set(requestedPaths(populate));
    const allowed = allowlist.filter((path) => requested.has(path));
    return allowed.length > 0 ? allowed : undefined;
}

module.exports = { requestedPaths, allowlistPopulate };
