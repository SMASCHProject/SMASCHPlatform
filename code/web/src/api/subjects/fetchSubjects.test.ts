import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { mockLogger, rSubject } from '../../tests';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchSubjects } from './fetchSubjects';

/*
The subject options of the profile edit form. A subject without a category cannot be sorted into
the form, so it is dropped (and logged) -- it must not take the other subjects with it.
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

describe('fetchSubjects', () => {
    it('maps the subjects on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rSubject(), rSubject({ id: 2, documentId: 'subject-2', name: 'Kunst' })]
        });

        const { subjects, error } = await fetchSubjects();

        expect(subjects.map(({ name }) => name)).toEqual(['Mathematik', 'Kunst']);
        expect(error).toBeUndefined();
    });

    it('asks the subjects endpoint in the given locale', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchSubjects('en');

        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                endpoint: Endpoint.SUBJECTS,
                queryOptions: { locale: 'en' },
                jwt: 'a-token'
            })
        );
    });

    it('populates the localizations when no locale is given', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchSubjects();

        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                endpoint: Endpoint.SUBJECTS,
                queryOptions: { populate: ['localizations'] }
            })
        );
    });

    it('answers an empty list and passes the error on when the CMS fails', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { subjects, error } = await fetchSubjects();

        expect(subjects).toEqual([]);
        expect(error).toMatchObject({ status: 500, message: 'Internal Server Error' });
    });

    // The mapper rejects a subject without a category; the list must survive that.
    it('drops a subject without a category, logs its id and keeps the others', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [
                rSubject(),
                rSubject({ id: 2, documentId: 'subject-broken', category: undefined })
            ]
        });

        const { subjects, error } = await fetchSubjects();

        expect(subjects.map(({ documentId }) => documentId)).toEqual(['subject-1']);
        expect(error).toBeUndefined();
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ subjectId: 'subject-broken' }),
            expect.any(String)
        );
    });

    it('drops a localization without a category but keeps its subject', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [
                rSubject({
                    localizations: [
                        rSubject({ id: 2, documentId: 'subject-en', locale: 'en' }),
                        rSubject({
                            id: 3,
                            documentId: 'subject-pl-broken',
                            locale: 'pl',
                            category: undefined
                        })
                    ]
                })
            ]
        });

        const { subjects, error } = await fetchSubjects();

        expect(subjects).toHaveLength(1);
        expect(subjects[0].localizations?.map(({ documentId }) => documentId)).toEqual([
            'subject-en'
        ]);
        expect(error).toBeUndefined();
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ subjectId: 'subject-pl-broken' }),
            expect.any(String)
        );
    });

    it('answers an error instead of throwing when the token lookup fails', async () => {
        const failure = new Error('cookies unavailable');
        mockedGetCurrentUserToken.mockRejectedValueOnce(failure);

        const { subjects, error } = await fetchSubjects();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(subjects).toEqual([]);
        expect(error).toBe(failure);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ err: failure }),
            expect.any(String)
        );
    });
});
