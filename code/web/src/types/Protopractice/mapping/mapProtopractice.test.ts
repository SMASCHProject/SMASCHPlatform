import { mockLogger, rProtopractice, rSchool } from '../../../tests';
import { RProtopractice } from '../remote/protopractice';
import { mapProtopractice, mapProtopractices } from './mapProtopractice';

describe('mapProtopractice', () => {
    it('maps the base info up to the top level', () => {
        expect(mapProtopractice(rProtopractice())).toMatchObject({
            id: 1,
            documentId: 'pp-1',
            title: 'Tandem Beispielstadt/Musterstadt',
            isFinished: false,
            members: [],
            schools: [],
            tabs: []
        });
    });

    it('maps the referenced template', () => {
        expect(mapProtopractice(rProtopractice()).template).toEqual({
            id: 5,
            documentId: 'template-1',
            identifier: 'co-design',
            name: 'Co Design'
        });
    });

    // Unpublished or deleted template: the relation is not populated, and the instance degrades.
    it('leaves the template undefined when the relation was not populated', () => {
        expect(mapProtopractice(rProtopractice({ template: undefined })).template).toBeUndefined();
    });

    // The aggregate a detail page is about: incomplete data throws and names the record, so the
    // page shows an error rather than "not found" (see the mapping rule in CLAUDE.md).
    it('throws when base was not populated', () => {
        expect(() => mapProtopractice(rProtopractice({ base: undefined }))).toThrow('pp-1');
    });

    // A protopractice without an owner has nobody who may administer it.
    it.each([
        ['no owners at all', undefined],
        ['an empty owner list', []]
    ])('throws for %s', (_case, owners) => {
        const withoutOwners = rProtopractice({
            base: {
                title: 'Tandem Beispielstadt/Musterstadt',
                owners,
                members: [],
                schools: []
            } as NonNullable<RProtopractice['base']>
        });

        expect(() => mapProtopractice(withoutOwners)).toThrow('Tandem Beispielstadt/Musterstadt');
    });

    // The schools are the tandem pair, read by position (MemberList, the boards' own container),
    // not a loose collection: dropping a broken one would shift the pair.
    it('throws when one school of the pair cannot be mapped', () => {
        const withBrokenSchool = rProtopractice({
            base: {
                title: 'Tandem Beispielstadt/Musterstadt',
                owners: rProtopractice().base!.owners,
                members: [],
                schools: [
                    rSchool({ name: 'Gesamtschule Beispielstadt', profileVisibility: undefined }),
                    rSchool({ id: 2, documentId: 'school-2', name: 'Schule Musterstadt' })
                ]
            } as NonNullable<RProtopractice['base']>
        });

        expect(() => mapProtopractice(withBrokenSchool)).toThrow('Gesamtschule Beispielstadt');
    });

    // What the CMS sends for a protopractice the caller does not take part in (school and
    // profile pages): no people, no tabs. Not a broken record.
    it('maps a summary without owners, members and tabs', () => {
        const summary = rProtopractice({
            isSummary: true,
            base: { title: 'Fremde PP', schools: [] } as NonNullable<RProtopractice['base']>
        });

        expect(mapProtopractice(summary)).toMatchObject({
            title: 'Fremde PP',
            owners: [],
            members: [],
            tabs: [],
            isSummary: true
        });
    });

    it('leaves isSummary out for a full protopractice', () => {
        expect(mapProtopractice(rProtopractice())).not.toHaveProperty('isSummary');
    });

    /*
    `Protopractice` declares the timestamps as Dates while Strapi sends ISO strings, so they have
    to be parsed here. They used to be spread through untouched, which left a string behind a
    field typed as Date.
    */
    it('parses the timestamps into dates', () => {
        const mapped = mapProtopractice(rProtopractice());

        expect(mapped.createdAt).toEqual(new Date('2026-01-02T10:00:00.000Z'));
        expect(mapped.updatedAt).toEqual(new Date('2026-01-03T10:00:00.000Z'));
        expect(mapped.publishedAt).toBeNull();
    });
});

describe('mapProtopractices', () => {
    it('maps an absent list to an empty one', () => {
        expect(mapProtopractices()).toEqual([]);
    });

    // One element of a collection: dropped and logged, so a broken record does not empty the
    // overview. The id is what makes the log line actionable in production -- see CLAUDE.md.
    it('drops and logs the records it could not map instead of failing the list', () => {
        const withoutOwners = rProtopractice({
            id: 2,
            documentId: 'pp-2',
            base: {
                title: 'Broken',
                owners: [],
                members: [],
                schools: []
            } as NonNullable<RProtopractice['base']>
        });

        const mapped = mapProtopractices([rProtopractice(), withoutOwners]);

        expect(mapped).toHaveLength(1);
        expect(mapped[0].id).toBe(1);
        expect(mockLogger().error).toHaveBeenCalledTimes(1);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ protopracticeId: 'pp-2', err: expect.any(Error) }),
            expect.any(String)
        );
    });
});
