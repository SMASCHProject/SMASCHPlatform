import { AccountType, Admin, PrivacyLevel, SchoolMember, User } from '../domain/user';
import { Pronouns, SchoolEditRights, NestedSchoolMember, Author, PupilsGroup } from '../../User';
import { RUser } from '../remote/user';
import { mapRImage } from '../../../api/helpers';
import { mapSubjects } from '../../Subject';
import { mapLanguages } from '../../Language';
import { mapSchool } from '../../School';
import { removeEmptyValues } from '../../../utils';
import { mapUserGeneratedContent } from '../../UserGeneratedContent/mapping/mapUserGeneratedContent';

export const mapPupilsGroup = (rGroup: RUser): PupilsGroup => {
    const { id, documentId, username, email, school, profilePicture } = rGroup;

    return {
        id,
        documentId,
        type: AccountType.Pupils,
        username,
        email,
        profilePicture: mapRImage(profilePicture),
        school: school ? mapSchool(school) : undefined,
        schoolEditRights: SchoolEditRights.Member
    };
};
export const mapUser = (user: RUser): User => {
    const {
        id,
        documentId,
        accountType,
        username,
        firstname,
        lastname,
        pronouns,
        job,
        additionalRole,
        profileVisibility,
        allowedToContact,
        interests,
        spokenLanguages,
        subjects,
        email,
        school,
        schoolEditRights,
        profilePicture,
        hasSeenWelcome,
        canContact
    } = user;

    if (accountType === AccountType.Pupils) return mapPupilsGroup(user);

    if (!firstname || !lastname) {
        throw new Error(
            `Could not map teacher or admin with id ${id}. Mandatory information is missing!`
        );
    }

    return {
        id,
        documentId,
        type: accountType as AccountType,
        username: firstname && lastname ? `${firstname} ${lastname}` : username,
        email,
        profilePicture: mapRImage(profilePicture),
        school: school ? mapSchool(school) : undefined,
        schoolEditRights: schoolEditRights as SchoolEditRights,
        firstname: firstname ?? undefined,
        lastname: lastname ?? undefined,
        pronouns: pronouns ? (pronouns as Pronouns) : undefined,
        job: job ? mapUserGeneratedContent(job) : undefined,
        additionalRole: additionalRole ? mapUserGeneratedContent(additionalRole) : undefined,
        profileVisibility: profileVisibility as PrivacyLevel | undefined,
        allowedToContact: allowedToContact as PrivacyLevel | undefined,
        interests: interests ? mapUserGeneratedContent(interests) : undefined,
        spokenLanguages: mapLanguages(spokenLanguages ?? []),
        subjects: mapSubjects(subjects ?? []),
        hasSeenWelcome,
        canContact
    };
};

export const mapSchoolMemberOrAdmin = (user: RUser): SchoolMember | Admin => {
    const {
        id,
        documentId,
        accountType,
        username,
        email,
        profilePicture,
        firstname,
        lastname,
        pronouns,
        job,
        additionalRole,
        profileVisibility,
        allowedToContact,
        interests,
        spokenLanguages,
        subjects,
        school,
        schoolEditRights,
        hasSeenWelcome,
        canContact
    } = user;

    if (accountType === AccountType.Pupils) {
        throw new Error(`Could not map pupil group account with id ${id} as a school member.`);
    }

    if (!firstname || !lastname) {
        throw new Error(`Could not map teacher with id ${id}. Mandatory information is missing!`);
    }

    return {
        id,
        documentId,
        type: accountType as AccountType.Teacher | AccountType.Admin,
        email,
        school: school ? mapSchool(school) : school,
        schoolEditRights: schoolEditRights as SchoolEditRights,
        profilePicture: mapRImage(profilePicture),
        firstname: firstname ?? undefined,
        lastname: lastname ?? undefined,
        username: firstname && lastname ? `${firstname} ${lastname}` : username,
        pronouns: pronouns ? (pronouns as Pronouns) : undefined,
        job: job ?? undefined,
        additionalRole: additionalRole ?? undefined,
        profileVisibility: profileVisibility as PrivacyLevel | undefined,
        allowedToContact: allowedToContact as PrivacyLevel | undefined,
        interests: interests ?? undefined,
        spokenLanguages: mapLanguages(spokenLanguages ?? []),
        subjects: mapSubjects(subjects ?? []),
        hasSeenWelcome,
        canContact
    };
};

// Do not throw any error if the user is being mapped within a nested context (e.g., when populating a school)
export const mapNestedSchoolMember = (user?: RUser | null): NestedSchoolMember | undefined => {
    if (!user) return undefined;
    const {
        id,
        documentId,
        accountType,
        username,
        firstname,
        lastname,
        pronouns,
        job,
        additionalRole,
        profileVisibility,
        allowedToContact,
        interests,
        email,
        schoolEditRights,
        profilePicture,
        hasSeenWelcome,
        spokenLanguages,
        canContact
    } = user;

    return {
        id,
        documentId,
        type: accountType as AccountType,
        username: firstname && lastname ? `${firstname} ${lastname}` : username,
        email,
        profilePicture: mapRImage(profilePicture),
        schoolEditRights: schoolEditRights as SchoolEditRights,
        firstname: firstname ?? undefined,
        lastname: lastname ?? undefined,
        pronouns: pronouns ? (pronouns as Pronouns) : undefined,
        job: job ?? undefined,
        additionalRole: additionalRole ?? undefined,
        profileVisibility: profileVisibility as PrivacyLevel | undefined,
        allowedToContact: allowedToContact as PrivacyLevel | undefined,
        interests: interests ?? undefined,
        spokenLanguages: mapLanguages(spokenLanguages ?? []),
        hasSeenWelcome,
        canContact
    };
};

export const mapAuthor = (user?: RUser | null): Author => {
    if (!user)
        return {
            id: 0,
            username: 'Unknown User'
        };
    const { id, username, firstname, lastname, profilePicture } = user;
    const hasName = firstname && lastname;

    return {
        id,
        username: hasName ? `${user.firstname} ${user.lastname}` : username,
        profilePicture: mapRImage(profilePicture)
    };
};

export const mapUsers = (users?: RUser[]) => (users ? users.map((user) => mapUser(user)) : []);

export const mapNestedSchoolMembers = (users?: RUser[]): NestedSchoolMember[] =>
    users ? removeEmptyValues(users.map((user) => mapNestedSchoolMember(user))) : [];
