'use strict';

const isPlainObject = (value) =>
    value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * The keys of a request body outside the allowed set, for write routes that answer anything
 * unexpected with a 400 instead of dropping it.
 *
 * @param {unknown} body
 * @param {string[]} allowed
 * @returns {string[]|null} the unexpected keys, or `null` when the body is no plain object
 */
const unexpectedFields = (body, allowed) => {
    if (!isPlainObject(body)) {
        return null;
    }
    return Object.keys(body).filter((field) => !allowed.includes(field));
};

module.exports = { unexpectedFields };
