import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { mockLogger, rContact } from '../../tests';
import { fetchFromCMS } from '../fetchFromCMS';
import { fetchContacts } from './fetchContacts';

/*
The contact section of the service page. The page treats it as optional: it logs `contactsError`
and renders without the section, so every failure has to arrive as `error` and never as a throw
(a throw would take the whole page down).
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

describe('fetchContacts', () => {
    it('maps the contacts on success', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: [rContact(), rContact({ id: 2, documentId: 'contact-2' })]
        });

        const { contacts, error } = await fetchContacts();

        expect(contacts.map(({ documentId }) => documentId)).toEqual(['contact-1', 'contact-2']);
        expect(error).toBeUndefined();
    });

    it('asks the contacts endpoint with the query options and the user token', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({ data: [] });

        await fetchContacts({ sort: ['lastname'] });

        expect(mockedFetchFromCMS).toHaveBeenCalledWith(
            expect.objectContaining({
                endpoint: Endpoint.CONTACTS,
                queryOptions: { sort: ['lastname'] },
                jwt: 'a-token'
            })
        );
    });

    it('answers an empty list and passes the error on when the CMS fails', async () => {
        mockedFetchFromCMS.mockResolvedValueOnce({
            data: null,
            error: { status: 500, name: 'InternalServerError', message: 'Internal Server Error' }
        });

        const { contacts, error } = await fetchContacts();

        expect(contacts).toEqual([]);
        expect(error).toMatchObject({ status: 500, message: 'Internal Server Error' });
    });

    it('answers an error instead of throwing when the token lookup fails', async () => {
        const failure = new Error('cookies unavailable');
        mockedGetCurrentUserToken.mockRejectedValueOnce(failure);

        const { contacts, error } = await fetchContacts();

        expect(mockedFetchFromCMS).not.toHaveBeenCalled();
        expect(contacts).toEqual([]);
        expect(error).toBe(failure);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ err: failure }),
            expect.any(String)
        );
    });
});
