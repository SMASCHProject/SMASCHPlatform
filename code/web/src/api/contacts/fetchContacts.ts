import { fetchFromCMS } from '../fetchFromCMS';
import { Endpoint } from '../../../constants';
import { getLogger } from '../../logger/logger';
import { FetchContactsInternalResponse, RContact, mapContacts } from '../../types/Contact';
import { getCurrentUserToken } from '../../auth/authSession';
import { StrapiQueryOptions } from '../../utils';
const fetchContactsLogger = getLogger('FetchContacts');

export const fetchContacts = async (
    queryOptions?: Partial<StrapiQueryOptions>
): Promise<FetchContactsInternalResponse> => {
    try {
        const jwt = (await getCurrentUserToken()) ?? '';

        const { data: contacts, error } = await fetchFromCMS<RContact[]>({
            endpoint: Endpoint.CONTACTS,
            queryOptions,
            jwt
        });
        return { contacts: mapContacts(contacts), error };
    } catch (error) {
        fetchContactsLogger.error({ err: error }, 'Could not fetch contacts');
        return {
            contacts: [],
            error: error as Error
        };
    }
};
