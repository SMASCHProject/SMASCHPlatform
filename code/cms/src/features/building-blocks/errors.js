'use strict';

/**
 * Errors of the buildingblock mutations, with a closed set of codes.
 *
 * Each of the 15 services used to throw strings of its own — 'TAB NOT FOUND' and 'TAB_NOT_FOUND',
 * 'NO_BLOCK_WITH_ID_x', 'BLOCK UPDATE IS GONE', six variants of '*_DATA_INCOMPLETE' — and every
 * controller handled a different subset of them. Two handlers checked for a code their service
 * never throws, turning a 400 into a 500.
 */

/** @typedef {'IDS_INCOMPLETE'|'INVALID_ID'|'TAB_NOT_FOUND'|'NODE_NOT_FOUND'|
 *            'LOCALIZED_WRITE_FAILED'|'RESULT_MISSING'|'UNKNOWN_BLOCK'|'UNKNOWN_FIELD'|
 *            'AMBIGUOUS_FIELD'|'FORBIDDEN'} BlockErrorCode */

const STATUS_BY_CODE = Object.freeze({
    IDS_INCOMPLETE: 400,
    INVALID_ID: 400,
    // The caller may write into the block, but not touch this item (`authorize` in mutateBlock).
    FORBIDDEN: 403,
    TAB_NOT_FOUND: 404,
    // Used to be a 500: the services threw `NO_CONTAINER_WITH_ID_x` and the controller fell
    // through to its else branch. A node that cannot be found is a 404.
    NODE_NOT_FOUND: 404,
    LOCALIZED_WRITE_FAILED: 500,
    RESULT_MISSING: 500,
    // A programming error in the registry call, not in the request.
    UNKNOWN_BLOCK: 500,
    UNKNOWN_FIELD: 500,
    AMBIGUOUS_FIELD: 500
});

class BlockError extends Error {
    /**
     * @param {BlockErrorCode} code
     * @param {string} message
     * @param {Object} [details] Logged, never handed to the client.
     */
    constructor(code, message, details) {
        super(message);
        this.name = 'BlockError';
        this.code = code;
        this.details = details;
    }
}

const blockError = (code, message, details) => new BlockError(code, message, details);

/**
 * Maps an error onto HTTP. Anything unknown becomes a 500 — an unexpected error must not pass as
 * a 4xx.
 *
 * Takes anything error-shaped rather than a `BlockError`: the controller also funnels errors from
 * Strapi and from plain `throw`s through here, and those carry no `code`.
 *
 * @param {{code?: string, message?: string}} error
 * @returns {{status: number, message: string, code: string}}
 */
const mapBlockError = (error) => ({
    status: STATUS_BY_CODE[error?.code] ?? 500,
    message: error?.message ?? 'Unexpected error',
    code: error?.code ?? 'UNKNOWN'
});

module.exports = { BlockError, blockError, mapBlockError, STATUS_BY_CODE };
