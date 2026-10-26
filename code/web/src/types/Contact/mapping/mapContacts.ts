import { RContact } from '../remote/contact';
import { Contact } from '../domain/contact';

const mapContact = (remoteContact: RContact): Contact => {
    return {
        ...remoteContact,
        website: remoteContact.website ?? undefined
    };
};

export const mapContacts = (contacts?: RContact[] | null) =>
    contacts ? contacts.map(mapContact) : [];
