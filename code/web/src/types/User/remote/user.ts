import {
    RTimeStamps,
    StrapiDocument,
    StrapiRelation,
    StrapiRelations
} from '../../General/remote/general';
import { RFile } from '../../Upload';
import { RSubject } from '../../Subject';
import { RLanguage } from '../../Language';
import { RSchool } from '../../School';
import { Pronouns } from '../domain/user';
import { RUserGeneratedContent } from '../../UserGeneratedContent/remote/userGeneratedContent';

type RPronouns = Pronouns;

export interface RUnpopulatedUserAttributes {
    // The CMS omits this for any foreign user the viewer may not contact (see `canContact` below),
    // colleagues of the own school included (`stripForeignUserFields`). Only the viewer's own
    // record always carries it.
    email?: string;
    username: string;
    accountType: 'teacher' | 'pupils_group' | 'admin';
    firstname: string | null;
    lastname: string | null;
    pronouns: RPronouns;
    job: RUserGeneratedContent | null;
    additionalRole: RUserGeneratedContent | null;
    interests: RUserGeneratedContent | null;
    // Both omitted for every foreign user (`HIDDEN_FOREIGN_FIELDS` in the CMS); only the viewer's
    // own record carries them.
    profileVisibility?: string;
    allowedToContact?: string;
    schoolEditRights: 'member' | 'editor' | 'admin';
    hasSeenWelcome: boolean;
    // Derived per caller by `user.findOne`/`user.me`: whether the viewer may contact this user.
    // Absent on the viewer's own row, which the CMS never annotates with it.
    canContact?: boolean;
}

export type RPopulatedUserAttributes = {
    school: RSchool;
    profilePicture: RFile | null;
    spokenLanguages: RLanguage[];
    subjects: RSubject[];
};

type RUser = StrapiDocument &
    RTimeStamps &
    RUnpopulatedUserAttributes &
    Partial<RPopulatedUserAttributes>;

interface RUserBody extends Omit<RUnpopulatedUserAttributes, 'email' | 'canContact'> {
    // Required for writes -- only reads of a foreign user can omit it.
    email: string;
    school: StrapiRelation;
    profilePicture: RFile | null;
    spokenLanguages?: StrapiRelations;
    subjects?: StrapiRelations;
    // Write-only: the CMS never returns this field, so it lives here instead of on
    // RUnpopulatedUserAttributes.
    password: string;
}

type RCreateUserBody = Pick<
    RUserBody,
    'email' | 'username' | 'pronouns' | 'firstname' | 'lastname' | 'school' | 'password'
>;

/*
What `PUT /users/me` accepts -- mirrors `WRITABLE_FIELDS` in the CMS
(`src/features/users/updateOwnProfile.js`). Any other field answers 400, so a new profile field has
to be added on both sides.
*/
type ROwnProfileBody = Partial<
    Pick<
        RUserBody,
        | 'firstname'
        | 'lastname'
        | 'pronouns'
        | 'job'
        | 'additionalRole'
        | 'interests'
        | 'spokenLanguages'
        | 'subjects'
        | 'allowedToContact'
        | 'profileVisibility'
        | 'hasSeenWelcome'
    >
>;

export type { RUser, RCreateUserBody, RUserBody, ROwnProfileBody };
