const fs = require('node:fs');
const path = require('node:path');

const TAB_SCHEMA = require('../../../../src/api/tab/content-types/tab/schema.json');
const {
    UID,
    specOf,
    pathTo,
    populatePathsOf,
    allPopulatePaths,
    blueprintOf
} = require('../../../../src/features/building-blocks/registry');

const COMPONENTS_DIR = path.join(__dirname, '../../../../src/components');

/** Reads the schema of a component UID, e.g. 'bb-components.post'. */
const readSchema = (uid) => {
    const [category, name] = uid.split('.');
    // The path comes from a registered UID, not from input.
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    return JSON.parse(fs.readFileSync(path.join(COMPONENTS_DIR, category, `${name}.json`), 'utf8'));
};

const KIND_OF_ATTRIBUTE = (attribute) => {
    if (attribute.type === 'component') return attribute.repeatable ? 'list' : 'single';
    if (attribute.type === 'relation') return 'relation';
    if (attribute.type === 'media') return 'media';
    return 'scalar';
};

/** Every attribute of a schema that needs populating. */
const populatableAttributes = (schema) =>
    Object.entries(schema.attributes).filter(([, a]) => KIND_OF_ATTRIBUTE(a) !== 'scalar');

const ALL_UIDS = Object.values(UID);

describe('buildingblock registry against the component schemas', () => {
    // Without this test the registry would be just another hand-kept list next to schema.json —
    // exactly the problem it is meant to remove.
    it('covers the tab.content dynamic zone completely, in both directions', () => {
        expect(ALL_UIDS.slice().sort()).toEqual(TAB_SCHEMA.attributes.content.components.sort());
    });

    describe.each(ALL_UIDS)('%s', (uid) => {
        const spec = specOf(uid);

        // The walk collects every deviation instead of asserting on the first one — on a schema
        // drift the failure then shows all affected fields at once.
        it('registers every populatable field of the schema', () => {
            const drift = [];

            const walk = (schema, fields, at) => {
                const registered = Object.keys(fields ?? {}).sort();
                const expected = populatableAttributes(schema)
                    .map(([name]) => name)
                    .sort();

                if (registered.join() !== expected.join()) {
                    drift.push({ at, registered, expected });
                }

                for (const [name, attribute] of populatableAttributes(schema)) {
                    const field = fields?.[name];
                    if (!field) continue;

                    const expectedKind = KIND_OF_ATTRIBUTE(attribute);
                    if (field.kind !== expectedKind) {
                        drift.push({ at: `${at}.${name}`, kind: field.kind, expectedKind });
                    }
                    // Only components have a schema of their own to descend into. Relations end at
                    // `expand`, media has no substructure.
                    if (attribute.type === 'component') {
                        walk(readSchema(attribute.component), field.fields, `${at}.${name}`);
                    }
                }
            };
            walk(readSchema(uid), spec.fields, uid);

            expect(drift).toEqual([]);
        });

        it('derives isTogether only where the schema has the field', () => {
            const schema = readSchema(uid);

            expect(Boolean(spec.isTogetherFrom)).toBe('isTogether' in schema.attributes);
            // It is always derived from a container list; a ternary keeps the assertion
            // unconditional, including for the blocks without the field.
            expect(spec.isTogetherFrom ? spec.fields[spec.isTogetherFrom].kind : 'list').toBe(
                'list'
            );
        });

        it('assigns idParam only to repeatable lists, and uniquely', () => {
            const seen = new Set([spec.idParam]);
            const problems = [];

            const walk = (fields) => {
                for (const [name, field] of Object.entries(fields ?? {})) {
                    if (field.idParam) {
                        if (field.kind !== 'list') problems.push(`${name}: idParam without a list`);
                        if (seen.has(field.idParam)) {
                            problems.push(`${name}: idParam ${field.idParam} used twice`);
                        }
                        seen.add(field.idParam);
                    }
                    if (field.stripIdOnCopy && field.kind !== 'list') {
                        problems.push(`${name}: stripIdOnCopy without a list`);
                    }
                    walk(field.fields);
                }
            };
            walk(spec.fields);

            expect(problems).toEqual([]);
        });
    });
});

describe('populatePathsOf', () => {
    it('requires no knowledge of the nesting', () => {
        expect(populatePathsOf(UID.MEETING, 'content')).toEqual([
            'content',
            'content.meetingContainer',
            'content.meetingContainer.meetings',
            'content.meetingContainer.meetings.creator',
            'content.meetingContainer.meetings.creator.profilePicture',
            'content.meetingContainer.meetings.meetingTitle',
            'content.meetingContainer.meetings.meetingDescription',
            'content.meetingContainer.meetings.additionalInformation'
        ]);
    });

    it('yields the same paths for a short key and a UID', () => {
        expect(populatePathsOf('bb-post-board')).toEqual(populatePathsOf(UID.POST_BOARD));
    });
});

describe('allPopulatePaths', () => {
    const paths = allPopulatePaths();

    it('is deduplicated', () => {
        expect(paths).toHaveLength(new Set(paths).size);
    });

    // The regressions that have already cost the copy path data once.
    it.each([
        'content.video',
        'content.poster',
        'content.meetingContainer.meetings.meetingTitle',
        'content.postItContainer.postItSections.post_its.postItText',
        'content.postContainer.postSections.posts.comments'
    ])('contains %s', (expected) => {
        expect(paths).toContain(expected);
    });

    // `links` is type "text" and so is `imageUrl` — scalar fields come along without populating.
    it.each([
        'content.postContainer.postSections.posts.links',
        'content.postItContainer.postItSections.post_its.image',
        'content.postItContainer.postItSections.post_its.imageUrl'
    ])('does not contain %s', (unexpected) => {
        expect(paths).not.toContain(unexpected);
    });
});

describe('pathTo', () => {
    it("resolves the way to a field's owner", () => {
        expect(pathTo('bb-post-board', 'posts')).toMatchObject({
            fieldName: 'posts',
            owner: 'postSections',
            hops: [
                { field: 'postContainer', idParam: 'containerId' },
                { field: 'postSections', idParam: 'sectionId' }
            ]
        });
    });

    it('knows the owner one level deeper as well', () => {
        expect(pathTo('bb-post-board', 'comments').owner).toBe('posts');
        expect(pathTo('bb-post-board', 'comments').hops).toHaveLength(3);
    });

    it('recognises fields directly on the block', () => {
        expect(pathTo('bb-360-video', 'video')).toMatchObject({ owner: 'block', hops: [] });
    });

    it('handles the differing reflection question structure without a special case', () => {
        expect(pathTo('bb-reflection-question', 'answers').owner).toBe('questions');
    });

    it('throws on an unknown field before anything happens', () => {
        expect(() => pathTo('bb-post-board', 'post_its')).toThrow(/UNKNOWN_FIELD/);
    });

    it('throws on an unknown block', () => {
        expect(() => pathTo('bb-nope', 'posts')).toThrow(/UNKNOWN_BLOCK/);
    });
});

describe('blueprintOf', () => {
    const board = {
        id: 5,
        __component: UID.POST_BOARD,
        isTogether: true,
        blockTitle: 'Board',
        postContainer: [
            {
                id: 10,
                containerTitle: 'C1',
                settings: { id: 11, isAdminConfirm: true },
                postSections: [
                    {
                        id: 20,
                        sectionTitle: 'S1',
                        posts: [{ id: 30, author: { id: 7 }, links: 'a, b' }]
                    }
                ]
            }
        ]
    };

    it('removes the id of the block and of the marked levels', () => {
        const blueprint = blueprintOf(board);

        expect(blueprint.id).toBeUndefined();
        expect(blueprint.postContainer[0].id).toBeUndefined();
        expect(blueprint.postContainer[0].postSections[0].id).toBeUndefined();
    });

    it('keeps content and relation targets', () => {
        const blueprint = blueprintOf(board);

        expect(blueprint.blockTitle).toBe('Board');
        expect(blueprint.postContainer[0].postSections[0].posts[0].links).toBe('a, b');
        // In a relation the id is the reference to a foreign record.
        expect(blueprint.postContainer[0].postSections[0].posts[0].author.id).toBe(7);
    });

    it('derives isTogether from the number of containers', () => {
        expect(blueprintOf(board).isTogether).toBe(true);

        const twoContainers = { ...board, postContainer: [...board.postContainer, { id: 12 }] };
        expect(blueprintOf(twoContainers).isTogether).toBe(false);
    });

    // The previous switch read `block.postItContainer` in the reflection question branch — a field
    // that block does not have, so isTogether could never get a value there.
    it('derives isTogether for reflection questions from the right field', () => {
        const block = {
            id: 1,
            __component: UID.REFLECTION_QUESTION,
            questionsContainer: [{ id: 2, questions: [] }]
        };

        expect(blueprintOf(block).isTogether).toBe(true);
    });

    it('leaves blocks without an isTogether field alone', () => {
        const video = { id: 1, __component: UID.VIDEO_360, video: { id: 9 } };

        expect(blueprintOf(video)).not.toHaveProperty('isTogether');
        expect(blueprintOf(video).video.id).toBe(9);
    });

    it('throws on an unregistered block instead of letting it pass silently', () => {
        expect(() => blueprintOf({ id: 1, __component: 'building-block.bb-ghost' })).toThrow(
            /UNKNOWN_BLOCK/
        );
    });
});
