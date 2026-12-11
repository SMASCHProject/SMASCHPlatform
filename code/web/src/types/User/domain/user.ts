import { UploadType, UploadedMedia } from '../../Upload/domain/upload';
import { FetchFailure, StrapiDocument } from '../../General';
import { School } from '../../School';
import { UserGeneratedContent } from '../../UserGeneratedContent/domain/userGeneratedContent';
import { Language } from '../../Language';
import { Subject } from '../../Subject';

export enum Pronouns {
    She = 'pronouns_she',
    He = 'pronouns_he',
    They = 'pronouns_they',
    None = 'pronouns_none',
    Other = 'pronouns_other'
}
export enum AccountType {
    Teacher = 'teacher',
    Pupils = 'pupils_group',
    Admin = 'admin'
}

export enum PrivacyLevel {
    Nobody = 'nobody',
    School = 'school',
    SchoolAndTandem = 'school_and_tandem',
    Everybody = 'everybody'
}

export enum SchoolEditRights {
    Member = 'member',
    Editor = 'editor',
    Admin = 'admin'
}

type ProfilePicture = UploadedMedia<UploadType.Image>;

interface UserBase extends StrapiDocument {
    type: AccountType;
    // Missing for any foreign user the caller may not contact (`canContact` false), colleagues of
    // the own school included. Only the viewer's own record always carries it.
    email?: string;
    username: string;
    profilePicture?: ProfilePicture;
    school?: School;
    schoolEditRights: SchoolEditRights;
}

interface SchoolMember extends Omit<UserBase, 'type'> {
    type: AccountType.Teacher;
    firstname: string;
    lastname: string;
    phone?: string;
    pronouns?: Pronouns;
    job?: UserGeneratedContent;
    additionalRole?: UserGeneratedContent;
    interests?: UserGeneratedContent;
    // Both absent on a foreign user -- the CMS hides them; only the viewer's own record has them.
    profileVisibility?: PrivacyLevel;
    allowedToContact?: PrivacyLevel;
    spokenLanguages: Language[];
    subjects: Subject[];
    hasSeenWelcome: boolean;
    // Derived by the CMS for the caller; absent on the viewer's own record.
    canContact?: boolean;
}
interface Admin extends Omit<SchoolMember, 'type'> {
    type: AccountType.Admin;
}

interface NestedSchoolMember extends Omit<UserBase, 'school'> {
    firstname?: string;
    lastname?: string;
    phone?: string;
    pronouns?: Pronouns;
    job?: UserGeneratedContent;
    additionalRole?: UserGeneratedContent;
    interests?: UserGeneratedContent;
    // Both absent on a foreign user -- the CMS hides them; only the viewer's own record has them.
    profileVisibility?: PrivacyLevel;
    allowedToContact?: PrivacyLevel;
    hasSeenWelcome: boolean;
    spokenLanguages: Language[];
    // Derived by the CMS for the caller; absent on the viewer's own record.
    canContact?: boolean;
}

interface PupilsGroup extends Omit<UserBase, 'type'> {
    type: AccountType.Pupils;
}

type User = SchoolMember | PupilsGroup | Admin;
type Author = Pick<User, 'id' | 'profilePicture' | 'username'>;

type FetchUserInternalResponse = { user?: User } & FetchFailure;

export type {
    User,
    SchoolMember,
    Admin,
    PupilsGroup,
    Author,
    FetchUserInternalResponse,
    ProfilePicture,
    NestedSchoolMember
};
