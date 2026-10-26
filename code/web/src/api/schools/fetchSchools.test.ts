import { mockLogger, rSchool } from '../../tests';
import { SchoolPopulation } from '../../types/School';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchSchool, fetchSchools } from './fetchSchools';

/*
Contract test for the notFound/error split, using fetchSchool as the template all single-object
fetch functions follow: only a 404 (or data: null without an error) is "not found" -- any other
failure (5xx, mapper throw) must surface as `error`, so pages can throw into the error boundary
instead of rendering "not found" for a record that exists.
*/

jest.mock('../fetchFromCMS', () => ({
    fetchFromCMS: jest.fn()
}));

jest.mock('../../auth/authSession', () => ({
    getCurrentUserToken: () => Promise.resolve('a-token')
}));

const mockedFetchFromCMS = fetchFromCMS as jest.MockedFunction<typeof fetchFromCMS>;

describe('fetchSchool', () => {
    it('maps the school on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rSchool() });

        const { school, error, notFound } = await fetchSchool('school-1');

        expect(school?.documentId).toBe('school-1');
        expect(error).toBeUndefined();
        expect(notFound).toBeUndefined();
    });

    it('answers notFound on a 404, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 404, name: 'NotFoundError', message: 'Not Found' }
        });

        const { school, error, notFound } = await fetchSchool('school-1');

        expect(school).toBeUndefined();
        expect(notFound).toBe(true);
        expect(error).toBeUndefined();
    });

    it('answers error on a 500, not notFound', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { school, error, notFound } = await fetchSchool('school-1');

        expect(school).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.status).toBe(500);
        expect(error?.message).toContain('Internal Server Error');
    });

    it('answers error when the mapper rejects the record, not notFound', async () => {
        // A school without profileVisibility exists in the CMS but cannot be mapped.
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: { ...rSchool(), profileVisibility: undefined }
        });

        const { school, error, notFound } = await fetchSchool('school-1');

        expect(school).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.message).toContain('privacy level');
    });
});

// The overview is a collection: one broken school is dropped and logged, the rest still renders.
describe('fetchSchools', () => {
    it('drops a school the mapper rejects and keeps the others, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [
                rSchool(),
                rSchool({ id: 2, documentId: 'school-2', profileVisibility: undefined })
            ]
        });

        const { schools, error } = await fetchSchools();

        expect(schools.map((school) => school.documentId)).toEqual(['school-1']);
        expect(error).toBeUndefined();
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ schoolId: 'school-2' }),
            expect.any(String)
        );
    });

    it('maps the schools on success, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rSchool(), rSchool({ id: 2, documentId: 'school-2' })]
        });

        const { schools, error } = await fetchSchools();

        expect(schools.map((school) => school.documentId)).toEqual(['school-1', 'school-2']);
        expect(error).toBeUndefined();
    });

    it('answers an empty list with the error, and logs it, when the CMS fails', async () => {
        const cmsError = { status: 500, name: 'InternalServerError', message: 'boom' };
        mockedFetchFromCMS.mockResolvedValueOnce({ data: null, error: cmsError });

        const { schools, error } = await fetchSchools();

        expect(schools).toEqual([]);
        expect(error).toEqual(cmsError);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ err: cmsError }),
            expect.any(String)
        );
    });

    describe('populate', () => {
        const sentPopulate = (call = 0) =>
            (mockedFetchFromCMS.mock.calls[call][0].queryOptions?.populate ?? []) as string[];

        beforeEach(() => {
            mockedFetchFromCMS.mockResolvedValue({ data: [] });
        });

        afterEach(() => {
            mockedFetchFromCMS.mockReset();
        });

        it('populates the basic paths, without members, by default', async () => {
            await fetchSchools();

            expect(sentPopulate()).toContain('spokenLanguages');
            expect(sentPopulate()).not.toContain('members');
        });

        it('populates the members only for the full variant', async () => {
            await fetchSchools({ populateVariant: SchoolPopulation.Full });

            expect(sentPopulate()).toContain('members');
            expect(sentPopulate()).toContain('members.profilePicture');
        });

        it('does not mutate the populate array of the caller', async () => {
            const options = { populateVariant: SchoolPopulation.Basic, populate: ['custom'] };

            await fetchSchools(options);

            expect(options.populate).toEqual(['custom']);
        });

        it('sends no duplicate populate paths when called twice with the same options object', async () => {
            const options = { populateVariant: SchoolPopulation.Basic, populate: ['custom'] };

            await fetchSchools(options);
            await fetchSchools(options);

            expect(sentPopulate(1)).toHaveLength(new Set(sentPopulate(1)).size);
        });

        it('keeps the populate paths the caller asked for', async () => {
            await fetchSchools({ populateVariant: SchoolPopulation.Basic, populate: ['custom'] });

            expect(sentPopulate()).toContain('custom');
            expect(sentPopulate()).toContain('spokenLanguages');
        });
    });
});
