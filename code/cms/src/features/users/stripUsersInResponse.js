const {
    findUsersForVisibility,
    schoolRelation,
    stripForeignUserFields
} = require('../policies/user-visibility');

const USER_UID = 'plugin::users-permissions.user';

const isObject = (value) => value !== null && typeof value === 'object';

/** The model an attribute's value belongs to, or null for scalars, media and polymorphic links. */
function childModelUid(attribute) {
    if (attribute.type === 'component') {
        return attribute.component;
    }
    if (attribute.type === 'relation' && attribute.target) {
        return attribute.target;
    }
    return null;
}

/**
 * Walks a sanitized entry along its schema and replaces every user row with `fn(row)` — at any
 * depth, in components, dynamic zones and relations of relations (`base.schools.members`).
 * Children are handled before the row that holds them. Returns a new structure; the input stays
 * untouched.
 *
 * @param {unknown} value
 * @param {string} uid - model uid of `value`
 * @param {(row: Object) => Object} fn
 * @returns {unknown}
 */
function mapUserRows(value, uid, fn) {
    if (Array.isArray(value)) {
        return value.map((entry) => mapUserRows(entry, uid, fn));
    }
    if (!isObject(value)) {
        return value;
    }

    const model = strapi.getModel(uid);
    if (!model?.attributes) {
        return value;
    }

    const mapped = { ...value };
    Object.entries(model.attributes).forEach(([key, attribute]) => {
        if (!isObject(mapped[key])) {
            return;
        }
        if (attribute.type === 'dynamiczone') {
            mapped[key] = mapped[key].map((block) =>
                block?.__component ? mapUserRows(block, block.__component, fn) : block
            );
            return;
        }
        const childUid = childModelUid(attribute);
        if (childUid) {
            mapped[key] = mapUserRows(mapped[key], childUid, fn);
        }
    });

    return uid === USER_UID ? fn(mapped) : mapped;
}

/**
 * Reduces every user row in a content-API response to what the viewer may see
 * (`stripForeignUserFields`). The stock sanitizer only removes `private` attributes, so a
 * populated `base.owners` or `members` carries every user's email and privacy settings otherwise.
 *
 * The school relation of each row is loaded in one query: populated user rows rarely carry their
 * school, and never its tandem schools.
 *
 * @param {unknown} data - sanitized entry or list
 * @param {string} uid - model uid of `data`
 * @param {Object|null} viewer - loaded with `findUserForVisibility`
 * @returns {Promise<unknown>}
 */
async function stripUsersInResponse(data, uid, viewer) {
    const userIds = [];
    mapUserRows(data, uid, (row) => {
        userIds.push(row.id);
        return row;
    });
    if (userIds.length === 0) {
        return data;
    }

    const targets = new Map(
        (await findUsersForVisibility(userIds)).map((target) => [target.id, target])
    );

    return mapUserRows(data, uid, (row) =>
        stripForeignUserFields(row, viewer, schoolRelation(viewer, targets.get(row.id)))
    );
}

module.exports = { mapUserRows, stripUsersInResponse };
