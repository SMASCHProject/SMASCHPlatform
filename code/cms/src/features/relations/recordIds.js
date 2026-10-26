'use strict';

// Pure id comparisons for relation payloads, shared by the policies and services.

/**
 * Whether `record` is the row the given id addresses — numeric id or documentId, because both
 * forms reach the API.
 *
 * @param {Object} record
 * @param {string} id
 * @returns {boolean}
 */
function isRecordId(record, id) {
    if (!record || id === null || id === undefined) {
        return false;
    }
    return String(record.id) === String(id) || record.documentId === id;
}

/**
 * Whether any of the records is the one the id addresses.
 *
 * @param {Array<Object>} records
 * @param {string} id
 * @returns {boolean}
 */
function someRecordHasId(records, id) {
    return Boolean(records?.some((record) => isRecordId(record, id)));
}

module.exports = { isRecordId, someRecordHasId };
