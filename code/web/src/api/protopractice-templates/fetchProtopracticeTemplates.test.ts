import { getCurrentUserToken } from '../../auth/authSession';
import { mockLogger, rProtopracticeTemplate } from '../../tests';
import { ProtopracticeTemplatePopulation } from '../../types/ProtopracticeTemplate';
import { fetchFromCMS } from '../fetchFromCMS';
import {
    fetchProtopracticeTemplate,
    fetchProtopracticeTemplates
} from './fetchProtopracticeTemplates';

/*
The notFound/error split of fetchSchools.test.ts, for the preview page. The template is looked up
by an identifier filter, so an unknown identifier answers with an empty list instead of a 404.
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

describe('fetchProtopracticeTemplate', () => {
    it('maps the first match on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [rProtopracticeTemplate()] });

        const { template, error, notFound } = await fetchProtopracticeTemplate('co-design');

        expect(template?.identifier).toBe('co-design');
        expect(error).toBeUndefined();
        expect(notFound).toBeUndefined();
    });

    it('answers notFound for an unknown identifier (empty list)', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        const { template, error, notFound } = await fetchProtopracticeTemplate('unknown');

        expect(template).toBeUndefined();
        expect(notFound).toBe(true);
        expect(error).toBeUndefined();
    });

    it('answers notFound on a 404, without an error', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 404, name: 'NotFoundError', message: 'Not Found' }
        });

        const { notFound, error } = await fetchProtopracticeTemplate('co-design');

        expect(notFound).toBe(true);
        expect(error).toBeUndefined();
    });

    it('answers error on a 500, not notFound', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { template, error, notFound } = await fetchProtopracticeTemplate('co-design');

        expect(template).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.status).toBe(500);
    });

    // Defensive: the identifier filter makes this unreachable today. Should a found record ever be
    // unusable, it is a broken aggregate -- an error, never a silent empty result.
    it('answers error when the found template cannot be mapped', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rProtopracticeTemplate({ identifier: undefined })]
        });

        const { template, error, notFound } = await fetchProtopracticeTemplate('co-design');

        expect(template).toBeUndefined();
        expect(notFound).toBeUndefined();
        expect(error?.message).toContain('template-1');
    });
});

/*
The list feeds the create-modal select and the preview overview. Both callers branch on `error`
(one throws, one logs and carries on), so a failure must never look like "no templates".
*/
describe('fetchProtopracticeTemplates', () => {
    it('maps the templates on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [
                rProtopracticeTemplate(),
                rProtopracticeTemplate({ id: 2, documentId: 'template-2', identifier: 'other' })
            ]
        });

        const { templates, error } = await fetchProtopracticeTemplates();

        expect(templates.map(({ identifier }) => identifier)).toEqual(['co-design', 'other']);
        expect(error).toBeUndefined();
    });

    it('answers an empty list and the error on a 500', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { templates, error } = await fetchProtopracticeTemplates();

        expect(templates).toEqual([]);
        expect(error?.message).toContain('Internal Server Error');
    });

    it('answers an empty list and an error without a session, and never calls the CMS', async () => {
        mockedGetCurrentUserToken.mockResolvedValueOnce(undefined);

        const { templates, error } = await fetchProtopracticeTemplates();

        expect(templates).toEqual([]);
        expect(error).toBeDefined();
        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
    });

    // A broken element of a collection is dropped and logged, it must not fail the whole list.
    it('drops a template without identifier, keeps the good one and logs the id', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [
                rProtopracticeTemplate({ documentId: 'broken', identifier: undefined }),
                rProtopracticeTemplate({ documentId: 'good', identifier: 'co-design' })
            ]
        });

        const { templates, error } = await fetchProtopracticeTemplates();

        expect(templates.map(({ documentId }) => documentId)).toEqual(['good']);
        expect(error).toBeUndefined();
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ templateId: 'broken' }),
            expect.any(String)
        );
    });

    describe('populate', () => {
        const sentQueryOptions = () => mockedFetchFromCMS.mock.calls[0][0].queryOptions;

        beforeEach(() => {
            mockedFetchFromCMS.mockResolvedValue({ data: [] });
        });

        it('populates nothing by default, so the list stays light', async () => {
            await fetchProtopracticeTemplates({ locale: 'de' });

            expect(sentQueryOptions()).toMatchObject({ locale: 'de', populate: [] });
        });

        it('populates the tabs for the full variant', async () => {
            await fetchProtopracticeTemplates({
                populateVariant: ProtopracticeTemplatePopulation.Full
            });

            expect(sentQueryOptions()?.populate).toEqual(
                expect.arrayContaining(['tabs', 'tabs.subtabs', 'tabs.localizations'])
            );
        });

        it('does not mutate the populate list of the caller', async () => {
            const callerPopulate = ['tabs'];

            await fetchProtopracticeTemplates({
                populateVariant: ProtopracticeTemplatePopulation.Full,
                populate: callerPopulate
            });

            expect(callerPopulate).toEqual(['tabs']);
        });
    });
});
