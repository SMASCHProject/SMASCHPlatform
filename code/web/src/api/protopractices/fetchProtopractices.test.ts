import { getCurrentUserToken } from '../../auth/authSession';
import { mockLogger, rProtopractice } from '../../tests';
import { ProtopracticeQueryOptions } from '../../types/Protopractice';
import { fetchFromCMS } from '../fetchFromCMS';
import {
    fetchProtopractice,
    fetchProtopractices,
    fetchProtopracticesOfSchool,
    fetchProtopracticesOfUser
} from './fetchProtopractices';

/*
The notFound/error split of fetchSchools.test.ts, for the protopractice detail page: only a 404
(or data: null without an error) is "not found"; a 5xx, a mapper throw or a missing session must
surface as `error`.
*/

jest.mock('../fetchFromCMS', () => ({
    fetchFromCMS: jest.fn()
}));

jest.mock('../../auth/authSession', () => ({
    getCurrentUserToken: jest.fn()
}));

const mockedFetchFromCMS = fetchFromCMS as jest.MockedFunction<typeof fetchFromCMS>;
const mockedGetCurrentUserToken = getCurrentUserToken as jest.MockedFunction<
    typeof getCurrentUserToken
>;

beforeEach(() => {
    mockedGetCurrentUserToken.mockResolvedValue('a-token');
});

describe('fetchProtopractice', () => {
    it('maps the protopractice on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rProtopractice() });

        const { protopractice, error, notFound } = await fetchProtopractice('pp-1');

        expect(protopractice?.documentId).toBe('pp-1');
        expect(error).toBeUndefined();
        expect(notFound).toBeUndefined();
    });

    it('answers notFound on a 404, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 404, name: 'NotFoundError', message: 'Not Found' }
        });

        const { protopractice, error, notFound } = await fetchProtopractice('pp-1');

        expect(protopractice).toBeUndefined();
        expect(notFound).toBe(true);
        expect(error).toBeUndefined();
    });

    it('answers error on a 500, not notFound', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { protopractice, error, notFound } = await fetchProtopractice('pp-1');

        expect(protopractice).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.status).toBe(500);
    });

    it('answers error when the mapper rejects the record, not notFound', async () => {
        // A protopractice without its base exists in the CMS but cannot be mapped.
        mockedFetchFromCMS.mockResolvedValueOnce({ data: rProtopractice({ base: undefined }) });

        const { protopractice, error, notFound } = await fetchProtopractice('pp-1');

        expect(protopractice).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.message).toContain('base was not populated');
    });

    it('answers error without a session and does not reach the CMS', async () => {
        mockedGetCurrentUserToken.mockResolvedValueOnce(undefined);

        const { protopractice, error, notFound } = await fetchProtopractice('pp-1');

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(protopractice).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error).toBeDefined();
    });
});

/*
The three list functions share one contract: a collection, so one broken element is dropped and
logged while the rest still arrives, and a failure (CMS error, no session) answers an empty list
plus an `error` the page can act on instead of an indistinguishable empty overview.
*/
const USER_ID = 7;
const SCHOOL_ID = 'school-1';

const listFunctions = [
    [
        'fetchProtopractices',
        (options?: Partial<ProtopracticeQueryOptions>) => fetchProtopractices(options)
    ],
    [
        'fetchProtopracticesOfUser',
        (options?: Partial<ProtopracticeQueryOptions>) =>
            fetchProtopracticesOfUser(USER_ID, options)
    ],
    [
        'fetchProtopracticesOfSchool',
        (options?: Partial<ProtopracticeQueryOptions>) =>
            fetchProtopracticesOfSchool(SCHOOL_ID, options)
    ]
] as const;

describe.each(listFunctions)('%s', (_name, fetchList) => {
    it('maps the list on success, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rProtopractice(), rProtopractice({ id: 2, documentId: 'pp-2' })]
        });

        const { protopractices, error } = await fetchList();

        expect(protopractices.map(({ documentId }) => documentId)).toEqual(['pp-1', 'pp-2']);
        expect(error).toBeUndefined();
    });

    it('answers an empty list and an error on a 500', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { protopractices, error } = await fetchList();

        expect(protopractices).toEqual([]);
        expect(error).toBeDefined();
    });

    // What requestToCMS answers when the CMS is unreachable.
    it('answers an empty list and an error on a network failure', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 0, name: 'NetworkError', message: 'fetch failed' }
        });

        const { protopractices, error } = await fetchList();

        expect(protopractices).toEqual([]);
        expect(error).toBeDefined();
    });

    it('answers an empty list and an error without a session, and does not reach the CMS', async () => {
        mockedGetCurrentUserToken.mockResolvedValueOnce(undefined);

        const { protopractices, error } = await fetchList();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(protopractices).toEqual([]);
        expect(error).toBeDefined();
    });

    it('drops a protopractice the mapper rejects and keeps the others, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rProtopractice({ id: 2, documentId: 'pp-2', base: undefined }), rProtopractice()]
        });

        const { protopractices, error } = await fetchList();

        expect(protopractices.map(({ documentId }) => documentId)).toEqual(['pp-1']);
        expect(error).toBeUndefined();
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ protopracticeId: 'pp-2' }),
            expect.any(String)
        );
    });

    // The populate list must not be built on the caller's array; a shared options object
    // (e.g. a module constant) would grow with every call.
    it('does not mutate the populate array of the caller', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });
        const options = { populate: ['base.members'] };

        await fetchList(options);

        expect(options.populate).toEqual(['base.members']);
    });
});

describe('fetchProtopracticesOfUser', () => {
    // The filter is the access-relevant part of the query: owner or member of exactly this user.
    it('asks the CMS for protopractices the user owns or is a member of', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchProtopracticesOfUser(USER_ID);

        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                queryOptions: expect.objectContaining({
                    filters: {
                        $or: [
                            { base: { owners: { id: USER_ID } } },
                            { base: { members: { id: USER_ID } } }
                        ]
                    }
                })
            })
        );
    });

    it('exposes the CMS status as `code` on failure', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 403, name: 'ForbiddenError', message: 'Forbidden' }
        });

        const { error } = await fetchProtopracticesOfUser(USER_ID);

        expect(error?.code).toBe(403);
    });

    // Caller options may add sorting or population, but must never replace the user scope.
    it('keeps the user scope when the caller passes its own filters', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchProtopracticesOfUser(USER_ID, { filters: { isFinished: true } });

        const { queryOptions } = mockedFetchFromCMS.mock.calls[0][0];
        expect(queryOptions?.filters).toEqual({
            $and: [
                {
                    $or: [
                        { base: { owners: { id: USER_ID } } },
                        { base: { members: { id: USER_ID } } }
                    ]
                },
                { isFinished: true }
            ]
        });
    });
});

describe('fetchProtopracticesOfSchool', () => {
    it('asks the CMS for protopractices of exactly this school', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchProtopracticesOfSchool(SCHOOL_ID);

        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                queryOptions: expect.objectContaining({
                    filters: { base: { schools: { documentId: SCHOOL_ID } } }
                })
            })
        );
    });

    it('exposes the CMS status as `code` on failure', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 403, name: 'ForbiddenError', message: 'Forbidden' }
        });

        const { error } = await fetchProtopracticesOfSchool(SCHOOL_ID);

        expect(error?.code).toBe(403);
    });

    it('keeps the school scope when the caller passes its own filters', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchProtopracticesOfSchool(SCHOOL_ID, { filters: { isFinished: true } });

        const { queryOptions } = mockedFetchFromCMS.mock.calls[0][0];
        expect(queryOptions?.filters).toEqual({
            $and: [{ base: { schools: { documentId: SCHOOL_ID } } }, { isFinished: true }]
        });
    });
});
