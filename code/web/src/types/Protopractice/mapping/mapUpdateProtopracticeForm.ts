import { makeStrapiRelations } from '../../../utils/mapping';
import { NestedSchoolMember } from '../../User';
import { Protopractice } from '../domain/protopractice';
import { RUpdateProtopracticeBody } from '../remote/protopractice';

/*
Every body is a full replacement of the base relations (`{ set: [...] }`), so each mapper has to
carry every list it does not change. The relation lists on a mapped `Protopractice` are always
arrays (`mapProtopractice` maps a missing relation to `[]`), so there is nothing to guard against.
*/

export const mapMakeAdminUpdateToBody = (
    protopractice: Protopractice,
    user: NestedSchoolMember
): RUpdateProtopracticeBody => {
    const { title, schools, members, owners } = protopractice;

    return {
        base: {
            title,
            owners: makeStrapiRelations([...owners, user]),
            members: makeStrapiRelations(members.filter((m) => m.id !== user.id)),
            schools: makeStrapiRelations(schools)
        }
    };
};

export const mapMakeEditorUpdateToBody = (
    protopractice: Protopractice,
    user: NestedSchoolMember
): RUpdateProtopracticeBody => {
    const { title, schools, members, owners } = protopractice;

    return {
        base: {
            title,
            owners: makeStrapiRelations(owners.filter((m) => m.id !== user.id)),
            members: makeStrapiRelations([...members, user]),
            schools: makeStrapiRelations(schools)
        }
    };
};

export const mapAddParticipantsUpdateToBody = (
    protopractice: Protopractice,
    newUsers: NestedSchoolMember[]
): RUpdateProtopracticeBody => {
    const { title, schools, members, owners } = protopractice;

    return {
        base: {
            title,
            owners: makeStrapiRelations(owners),
            members: makeStrapiRelations([...members, ...newUsers]),
            schools: makeStrapiRelations(schools)
        }
    };
};

export const mapNewTitleToUpdateToBody = (
    protopractice: Protopractice,
    newTitle: string
): RUpdateProtopracticeBody => {
    const { schools, members, owners } = protopractice;

    return {
        base: {
            title: newTitle,
            owners: makeStrapiRelations(owners),
            members: makeStrapiRelations(members),
            schools: makeStrapiRelations(schools)
        }
    };
};
