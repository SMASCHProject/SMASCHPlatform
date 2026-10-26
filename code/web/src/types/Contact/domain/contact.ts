import { StrapiDocument } from '../../General';

export interface Contact extends StrapiDocument {
    firstname: string;
    lastname: string;
    email: string;
    city: string;
    country: string;
    website?: string;
}

export type FetchContactsInternalResponse = {
    contacts: Contact[];
    error?: Error;
};
