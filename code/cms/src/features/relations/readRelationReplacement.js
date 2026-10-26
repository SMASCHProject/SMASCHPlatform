/**
 * Normalises one entry of a relation payload to a comparable id string. Strapi accepts numeric
 * ids, documentIds and objects carrying either; the frontend sends numeric ids coerced to
 * strings (`makeStrapiRelations`).
 *
 * @param {unknown} entry
 * @returns {string|null} null when the entry carries no usable id
 */
function toIdString(entry) {
    if (entry === null || entry === undefined) {
        return null;
    }
    if (typeof entry === 'number' || typeof entry === 'string') {
        const id = String(entry).trim();
        return id.length > 0 ? id : null;
    }
    if (typeof entry === 'object') {
        const id = entry.documentId ?? entry.id;
        return id === null || id === undefined ? null : String(id);
    }
    return null;
}

/**
 * Reads a relation payload as a *full replacement* — the only form the frontend sends for the
 * `base` relations (`makeStrapiRelations` produces `{ set: [...] }`), plus the plain id array
 * Strapi treats the same way.
 *
 * `connect`, `disconnect` and a bare id state a delta instead of a result. The policies and the
 * create service all reason about the resulting list, so those forms are rejected rather than
 * half-checked; nothing in the frontend uses them on a protopractice.
 *
 * @param {unknown} value
 * @returns {Array<string>|null} the ids the write asks for, or null when the payload is not a
 *   readable replacement
 */
function readRelationReplacement(value) {
    let entries;

    if (Array.isArray(value)) {
        entries = value;
    } else if (value !== null && typeof value === 'object') {
        const keys = Object.keys(value);
        if (keys.length !== 1 || keys[0] !== 'set' || !Array.isArray(value.set)) {
            return null;
        }
        entries = value.set;
    } else {
        return null;
    }

    const ids = entries.map(toIdString);

    return ids.some((id) => id === null) ? null : ids;
}

module.exports = { readRelationReplacement, toIdString };
