'use strict';

const { blockError } = require('./errors');

/**
 * Buildingblock registry — the single description of the 11 block types in the `tab.content`
 * dynamic zone.
 *
 * The same knowledge used to live in four places: `CONTENT_POPULATE` in
 * `api/tab/helpers/getFullPopulatedTab.js`, the `makeBlockBlueprints` switch in
 * `api/tab/helpers/createCopyTab.js`, and one ad-hoc populate list per buildingblock service.
 * They drifted apart: for the meeting block `add-meeting` populated 9 paths and `delete-meeting`
 * 17, and `posts.comments` was missing from the `add-post` response entirely.
 *
 * What lives here and cannot be derived from `schema.json`:
 *   - `idParam`  — the request parameter carrying a level's id. This is what keeps the odd one
 *                  out (`blockId`, only on bb-360-video) invisible to callers.
 *   - `expand`   — how far a relation is resolved. Its target sits outside the components, so a
 *                  structural walk would never terminate.
 *   - `stripIdOnCopy` — which levels lose their id when a template is copied.
 *   - `isTogetherFrom` — the container list `isTogether` is derived from.
 *
 * Everything else is structure and is checked against the component schemas by
 * `tests/unit/features/building-blocks/registry.test.js`: every field exists, no populate path
 * points at a scalar field, and no component, media or relation field is missing here. That is
 * the counterweight to this registry now being the only source.
 */

/** The UIDs of the `tab.content` dynamic zone. @see src/api/tab/content-types/tab/schema.json */
const UID = Object.freeze({
    ACCORDION: 'building-block.bb-accordion',
    DOCUMENT_DOWNLOAD: 'building-block.bb-document-download',
    H5P: 'building-block.bb-h5-p',
    MARKDOWN: 'building-block.bb-markdown',
    MEDIA: 'building-block.bb-media',
    MEETING: 'building-block.bb-meeting',
    POST_BOARD: 'building-block.bb-post-board',
    POST_IT_BOARD: 'building-block.bb-post-it-board',
    REFLECTION_QUESTION: 'building-block.bb-reflection-question',
    TIMELINE: 'building-block.bb-timeline',
    VIDEO_360: 'building-block.bb-360-video'
});

/**
 * A field below a buildingblock that needs populating.
 *
 * @typedef {Object} FieldSpec
 * @property {'list'|'single'|'relation'|'media'} kind
 *           `list` = repeatable component, `single` = single component.
 * @property {string} [idParam] Lists only: the request parameter carrying an item's id.
 *           A field with an `idParam` is an *addressable level* — the path to it is resolved from
 *           the registry instead of being spelled out by the caller.
 *  @property {boolean} [stripIdOnCopy] Drop the items' `id` when building a blueprint.
 * @property {boolean} [dropEmptyOnCopy] Lists only: leave items without any content out of a
 *           blueprint. Set on the user-generated levels, never on editorial structure — an empty
 *           question in a template is a template, an empty post is litter.
 * @property {string[]} [expand] Relations only: sub-paths to populate along with it.
 * @property {Object<string, FieldSpec>} [fields] Nested fields.
 */

/**
 * @typedef {Object} BlockSpec
 * @property {string} idParam The request parameter carrying the block's own id.
 * @property {string} [isTogetherFrom] Container field `isTogether` is derived from.
 * @property {Object<string, FieldSpec>} fields
 */

/**
 * Every user relation is resolved to the same depth — the profile picture hangs off the author.
 * @type {FieldSpec}
 */
const userRelation = { kind: 'relation', expand: ['profilePicture'] };

/**
 * `general.user-generated-content` only carries `text` and `lang`, so nothing below it.
 * @type {FieldSpec}
 */
const userGeneratedContent = { kind: 'single' };

/** @type {Object<string, BlockSpec>} */
const BLOCKS = {
    [UID.POST_BOARD]: {
        idParam: 'bbId',
        isTogetherFrom: 'postContainer',
        fields: {
            postContainer: {
                kind: 'list',
                idParam: 'containerId',
                stripIdOnCopy: true,
                fields: {
                    settings: { kind: 'single' },
                    postSections: {
                        kind: 'list',
                        idParam: 'sectionId',
                        stripIdOnCopy: true,
                        fields: {
                            posts: {
                                kind: 'list',
                                idParam: 'postId',
                                dropEmptyOnCopy: true,
                                fields: {
                                    author: userRelation,
                                    postTitle: userGeneratedContent,
                                    postText: userGeneratedContent,
                                    // bb-components.post-media, holding only url and is360.
                                    // `links` is deliberately absent: type "text", so scalar.
                                    media: { kind: 'list' },
                                    comments: {
                                        kind: 'list',
                                        idParam: 'commentId',
                                        dropEmptyOnCopy: true,
                                        fields: {
                                            answerText: userGeneratedContent,
                                            author: userRelation
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    },

    [UID.POST_IT_BOARD]: {
        idParam: 'bbId',
        isTogetherFrom: 'postItContainer',
        fields: {
            postItContainer: {
                kind: 'list',
                idParam: 'containerId',
                stripIdOnCopy: true,
                fields: {
                    settings: { kind: 'single' },
                    postItSections: {
                        kind: 'list',
                        idParam: 'sectionId',
                        stripIdOnCopy: true,
                        fields: {
                            post_its: {
                                kind: 'list',
                                idParam: 'postItId',
                                dropEmptyOnCopy: true,
                                fields: {
                                    author: userRelation,
                                    postItText: userGeneratedContent
                                    // The image lives in the scalar `imageUrl`, so there is
                                    // nothing to populate for it. An earlier path
                                    // `post_its.image` pointed at a field that never existed.
                                }
                            }
                        }
                    }
                }
            }
        }
    },

    // The `meetingContainer` field points at the component `bb-components.question-container`
    // (displayName "Meeting Container"). It has no `settings` field — which is why meeting
    // boards have no settings endpoint.
    [UID.MEETING]: {
        idParam: 'bbId',
        isTogetherFrom: 'meetingContainer',
        fields: {
            meetingContainer: {
                kind: 'list',
                idParam: 'containerId',
                stripIdOnCopy: true,
                fields: {
                    meetings: {
                        kind: 'list',
                        idParam: 'meetingId',
                        dropEmptyOnCopy: true,
                        fields: {
                            creator: userRelation,
                            meetingTitle: userGeneratedContent,
                            meetingDescription: userGeneratedContent,
                            additionalInformation: userGeneratedContent
                        }
                    }
                }
            }
        }
    },

    [UID.REFLECTION_QUESTION]: {
        idParam: 'bbId',
        isTogetherFrom: 'questionsContainer',
        fields: {
            questionsContainer: {
                kind: 'list',
                idParam: 'containerId',
                stripIdOnCopy: true,
                fields: {
                    settings: { kind: 'single' },
                    questions: {
                        kind: 'list',
                        idParam: 'questionId',
                        stripIdOnCopy: true,
                        fields: {
                            answers: {
                                kind: 'list',
                                idParam: 'answerId',
                                dropEmptyOnCopy: true,
                                fields: {
                                    answerText: userGeneratedContent,
                                    author: userRelation
                                }
                            }
                        }
                    }
                }
            }
        }
    },

    // `video` is required in the schema, so a copy without it fails validation.
    [UID.VIDEO_360]: {
        idParam: 'blockId',
        fields: {
            video: { kind: 'media' },
            poster: { kind: 'media' }
        }
    },

    [UID.ACCORDION]: {
        idParam: 'bbId',
        fields: {
            accordions: { kind: 'list', idParam: 'accordionId', stripIdOnCopy: true }
        }
    },

    // Unlike every other list, `timelinePoint` keeps its id when copied. That reproduces the
    // previous switch, which let bb-timeline fall through to its default branch. To be decided
    // separately rather than changed as a side effect of this refactor.
    [UID.TIMELINE]: {
        idParam: 'bbId',
        fields: {
            timelinePoint: { kind: 'list', idParam: 'pointId' }
        }
    },

    [UID.MEDIA]: { idParam: 'bbId', fields: { media: { kind: 'media' } } },
    [UID.DOCUMENT_DOWNLOAD]: { idParam: 'bbId', fields: { media: { kind: 'media' } } },
    [UID.H5P]: { idParam: 'bbId', fields: {} },
    [UID.MARKDOWN]: { idParam: 'bbId', fields: {} }
};

/** Short key ('bb-post-board') to UID, so callers need not spell out the prefix. */
const UID_BY_KEY = Object.freeze(
    Object.fromEntries(Object.values(UID).map((uid) => [uid.split('.')[1], uid]))
);

const resolveUid = (blockKey) => (blockKey?.includes('.') ? blockKey : UID_BY_KEY[blockKey]);

/**
 * @param {string} blockKey UID or short key.
 * @returns {BlockSpec}
 * @throws {Error} UNKNOWN_BLOCK — a programming error, thrown before any I/O.
 */
const specOf = (blockKey) => {
    const spec = BLOCKS[resolveUid(blockKey)];
    if (!spec) throw blockError('UNKNOWN_BLOCK', `UNKNOWN_BLOCK_${blockKey}`, { blockKey });

    return spec;
};

/** @param {string} blockKey @returns {string} the full UID */
const uidOf = (blockKey) => {
    specOf(blockKey);
    return resolveUid(blockKey);
};

/**
 * Collects the populate paths of a field tree.
 *
 * @param {Object<string, FieldSpec>} fields
 * @param {string} prefix
 * @returns {string[]}
 */
const collectPaths = (fields, prefix) => {
    const paths = [];
    for (const [name, field] of Object.entries(fields ?? {})) {
        const path = prefix ? `${prefix}.${name}` : name;
        paths.push(path);
        for (const sub of field.expand ?? []) paths.push(`${path}.${sub}`);
        paths.push(...collectPaths(field.fields, path));
    }
    return paths;
};

/**
 * Populate paths of a single block type.
 *
 * @param {string} blockKey
 * @param {string} [prefix='content'] '' for block-relative, 'content' for a tab read.
 * @returns {string[]}
 */
const populatePathsOf = (blockKey, prefix = 'content') => {
    const paths = collectPaths(specOf(blockKey).fields, prefix);
    return prefix ? [prefix, ...paths] : paths;
};

/**
 * Populate paths across all block types, deduplicated and stably sorted.
 * Feeds `CONTENT_POPULATE` in `api/tab/helpers/getFullPopulatedTab.js`.
 *
 * @param {string} [prefix='content']
 * @returns {string[]}
 */
const allPopulatePaths = (prefix = 'content') => {
    const paths = Object.keys(BLOCKS).flatMap((uid) => populatePathsOf(uid, prefix));
    return [...new Set(paths)].sort();
};

/**
 * Resolves a field name to its path below the block.
 *
 * The caller only names the field it mutates (`'posts'`); which ids that requires is described
 * here. That is why no handler can assemble an id sequence incorrectly any more.
 *
 * @param {string} blockKey
 * @param {string} fieldName
 * @returns {{hops: Array<{field: string, idParam: string}>, field: FieldSpec,
 *           fieldName: string, owner: string}}
 *          `hops` are the addressable levels down to the field's owner, `owner` is that level's
 *          name ('block' when the field hangs off the block itself).
 * @throws {Error} UNKNOWN_FIELD | AMBIGUOUS_FIELD
 */
const pathTo = (blockKey, fieldName) => {
    const spec = specOf(blockKey);
    const matches = [];

    const walk = (fields, hops, owner) => {
        for (const [name, field] of Object.entries(fields ?? {})) {
            if (name === fieldName) matches.push({ hops: [...hops], field, fieldName, owner });
            if (field.idParam) {
                walk(field.fields, [...hops, { field: name, idParam: field.idParam }], name);
            } else {
                walk(field.fields, hops, owner);
            }
        }
    };
    walk(spec.fields, [], 'block');

    if (matches.length === 0) {
        throw blockError('UNKNOWN_FIELD', `UNKNOWN_FIELD_${fieldName}`, { fieldName });
    }
    // A field name occurring twice would not be uniquely addressable. That does not happen
    // today; it should surface when a new block is registered, not during a request.
    if (matches.length > 1) {
        throw blockError('AMBIGUOUS_FIELD', `AMBIGUOUS_FIELD_${fieldName}`, { fieldName });
    }
    return matches[0];
};

/**
 * Values that carry no content. `false` and `0` are in here on purpose: they are the schema
 * defaults of fields like `isApproved`, so their presence says nothing about a node holding
 * anything.
 */
const isBlankValue = (value) =>
    value === null || value === undefined || value === '' || value === false || value === 0;

/**
 * Fields that say nothing about whether a node holds content.
 *
 * `id` and `__component` identify a node. `isApproved` is a moderation status — and an empty shell
 * carries a visible approve button, so somebody clicking it must not make the shell look like
 * content. Six such approved-but-empty posts sat in the database.
 */
const NON_CONTENT_FIELDS = new Set(['id', '__component', 'isApproved']);

/**
 * Whether a node carries any content at all.
 *
 * Recursive, because the empty shells in the templates do have a `postText` component — one whose
 * `text` and `lang` are both null. A present-but-empty component is not content.
 *
 * @param {Object} node
 * @param {Object<string, FieldSpec>} [fields] The node's field specs, if it has any.
 * @returns {boolean}
 */
const isEmptyNode = (node, fields) => {
    if (!node) return true;

    for (const [name, value] of Object.entries(node)) {
        if (NON_CONTENT_FIELDS.has(name)) continue;

        const field = fields?.[name];

        // A field the registry does not describe is scalar.
        if (!field) {
            if (!isBlankValue(value)) return false;
            continue;
        }
        if (field.kind === 'list') {
            if ((value ?? []).some((item) => !isEmptyNode(item, field.fields))) return false;
        } else if (field.kind === 'single') {
            if (!isEmptyNode(value, field.fields)) return false;
        } else if (Array.isArray(value) ? value.length > 0 : !isBlankValue(value)) {
            // A populated relation or media file is content in itself.
            return false;
        }
    }
    return true;
};

/**
 * Builds a copyable blueprint of a block: its `id` goes, so do the ids of the levels marked
 * `stripIdOnCopy`, items without content on the levels marked `dropEmptyOnCopy`, and
 * `isTogether` is derived anew.
 *
 * Replaces the `makeBlockBlueprints` switch in `api/tab/helpers/createCopyTab.js`, whose
 * reflection question branch read `postItContainer` — a field that block does not have, so
 * `isTogether` could never get a value there.
 *
 * Relations and media are left alone: there, `id` is the reference to a foreign record rather
 * than a duplicate.
 *
 * @param {Object} block An element of `tab.content`.
 * @returns {Object}
 * @throws {Error} UNKNOWN_BLOCK
 */
const blueprintOf = (block) => {
    const spec = specOf(block.__component);

    const stripLevel = (node, fields) => {
        const result = { ...node };
        for (const [name, field] of Object.entries(fields ?? {})) {
            const value = result[name];
            if (!value) continue;
            if (field.kind !== 'list' && field.kind !== 'single') continue;

            if (field.kind === 'single') {
                result[name] = stripLevel(value, field.fields);
                continue;
            }
            result[name] = value
                // Empty user-generated items in a template used to travel into every copy: that is
                // where the "Unknown User" shells in the localizations came from.
                .filter((item) => !(field.dropEmptyOnCopy && isEmptyNode(item, field.fields)))
                .map((item) => {
                    const next = stripLevel(item, field.fields);
                    if (field.stripIdOnCopy) delete next.id;
                    return next;
                });
        }
        return result;
    };

    const { id, isTogether, ...rest } = block;
    const blueprint = stripLevel(rest, spec.fields);

    if (spec.isTogetherFrom) {
        blueprint.isTogether = (blueprint[spec.isTogetherFrom] ?? []).length === 1;
    }
    return blueprint;
};

module.exports = {
    UID,
    specOf,
    uidOf,
    pathTo,
    populatePathsOf,
    allPopulatePaths,
    blueprintOf,
    isEmptyNode
};
