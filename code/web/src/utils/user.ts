import {
    AccountType,
    Admin,
    NestedSchoolMember,
    PupilsGroup,
    SchoolEditRights,
    SchoolMember,
    User
} from '../types';
import { School } from '../types/School';

export const isTeacher = (user: User): user is SchoolMember => user.type === AccountType.Teacher;
export const isAdmin = (user: User): user is Admin => user.type === AccountType.Admin;
export const isPupilAccount = (user: User | NestedSchoolMember): user is PupilsGroup =>
    user.type === AccountType.Pupils;

export const isSchoolOfUser = (school: School, user: User): boolean => {
    if (user.school) return user.school.documentId === school.documentId;
    else return !!school.members.find(({ id }) => id === user.id);
};

export const hasEditRights = (user: User): boolean =>
    user.schoolEditRights === SchoolEditRights.Admin ||
    user.schoolEditRights === SchoolEditRights.Editor;

export const isEditRights = (value: string): value is SchoolEditRights => {
    return (
        value === SchoolEditRights.Admin ||
        value === SchoolEditRights.Editor ||
        value === SchoolEditRights.Member
    );
};
