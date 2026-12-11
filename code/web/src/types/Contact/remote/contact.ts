import { StrapiDocument } from '../../General';

export interface RContact extends StrapiDocument {
    firstname: string;
    lastname: string;
    email: string;
    city: string;
    country: string;
    website: string | null;
}
