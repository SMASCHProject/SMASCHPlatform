import { getLogger } from '../logger/logger';
import { Author, User } from '../types';
import { BBContainerSettings } from '../types/BuildingBlock';
import { Protopractice, ProtopracticePOV } from '../types/Protopractice/domain/protopractice';
import { ProtopracticeTemplate } from '../types/ProtopracticeTemplate';
import { sortByCreatedAt } from './array';
import { isAdmin, isPupilAccount, isTeacher } from './user';

const logger = getLogger('protopractices');

const userIsMemberOfPP = (user: User, protopractice: Protopractice) =>
    !![...protopractice.members, ...protopractice.owners].find((member) => member.id === user.id);

export const userCanViewPP = (user: User, protopratice: Protopractice) => {
    // Admins can see all protopractices
    if (isAdmin(user)) return true;

    const userIsMember = userIsMemberOfPP(user, protopratice);
    // only members can see the protopractice
    if (userIsMember) return true;
    else return false;
};

export const userIsPPAdmin = (user: User, protopratice: Protopractice) => {
    const userIsOwner = protopratice.owners.find((member) => member.id === user.id);
    // owners of the pp have admin rights
    if (userIsOwner) return true;
    else return false;
};

export const getProtopracticePOV = (
    user: User,
    protopractice: Protopractice | ProtopracticeTemplate
): ProtopracticePOV => {
    if (
        (isProtopracticeInstance(protopractice) && protopractice.isFinished) ||
        isTemplate(protopractice)
    )
        return ProtopracticePOV.Preview;
    if (isPupilAccount(user) && userIsMemberOfPP(user, protopractice))
        return ProtopracticePOV.PupilsGroup;
    if (userIsPPAdmin(user, protopractice)) return ProtopracticePOV.Admin;
    else if (userIsMemberOfPP(user, protopractice)) return ProtopracticePOV.Member;
    else if (isAdmin(user)) return ProtopracticePOV.GuestSuperAdmin;
    else if (isTeacher(user)) return ProtopracticePOV.GuestTeacher;
    else {
        logger.error({ userId: user.id }, 'Unexpected protopractice POV');
        return ProtopracticePOV.Unknown;
    }
};

const isTemplate = (
    protopractice: Protopractice | ProtopracticeTemplate
): protopractice is ProtopracticeTemplate => !isProtopracticeInstance(protopractice);

const isProtopracticeInstance = (
    protopractice: Protopractice | ProtopracticeTemplate
): protopractice is Protopractice =>
    'title' in protopractice && 'members' in protopractice && 'owners' in protopractice;

export const sortProtopractices = (protopractices: Protopractice[]) => {
    const currentProtopractices = [] as Protopractice[];
    const finishedProtopractices = [] as Protopractice[];

    for (const protopractice of protopractices) {
        if (protopractice.isFinished) finishedProtopractices.push(protopractice);
        else currentProtopractices.push(protopractice);
    }
    return {
        currentProtopractices: sortByCreatedAt(currentProtopractices),
        finishedProtopractices: sortByCreatedAt(finishedProtopractices)
    };
};

export const getUserContainerPermissions = (
    pov: ProtopracticePOV,
    isFirstContainer: boolean,
    isUsersOwnContainer: boolean,
    settings: BBContainerSettings
): { canEdit: boolean; canView: boolean } => {
    if (pov === ProtopracticePOV.Preview) return { canEdit: false, canView: true };
    if (pov === ProtopracticePOV.Admin || pov === ProtopracticePOV.Member)
        return { canEdit: true, canView: true };
    if (pov === ProtopracticePOV.GuestSuperAdmin) return { canEdit: false, canView: true };
    if (pov === ProtopracticePOV.GuestTeacher) return { canEdit: false, canView: true };

    if (pov === ProtopracticePOV.PupilsGroup) {
        const canEdit =
            (isFirstContainer && isUsersOwnContainer && settings.isEditableSchool1) ||
            (isFirstContainer && !isUsersOwnContainer && settings.isEditableSchool2) ||
            (!isFirstContainer && isUsersOwnContainer && settings.isEditableSchool2) ||
            (!isFirstContainer && !isUsersOwnContainer && settings.isEditableSchool1);

        const canView =
            (isFirstContainer && isUsersOwnContainer && settings.isVisibleSchool1) ||
            (isFirstContainer && !isUsersOwnContainer && settings.isVisibleSchool2) ||
            (!isFirstContainer && isUsersOwnContainer && settings.isVisibleSchool2) ||
            (!isFirstContainer && !isUsersOwnContainer && settings.isVisibleSchool1);

        return { canEdit, canView };
    } else return { canEdit: false, canView: true };
};

/**
 * Whether the user may remove a post or post-it, mirroring the CMS (`mayRemoveEntry` in
 * `block-content-access.js`): teachers of the protopractice moderate and remove any entry, a group
 * account only its own. "Own" is the group account, not the pupil: the whole group shares the
 * login.
 */
export const canRemoveEntry = (
    pov: ProtopracticePOV,
    userId: User['id'],
    author: Pick<Author, 'id'> | undefined
) => {
    if (pov === ProtopracticePOV.Admin || pov === ProtopracticePOV.Member) return true;
    return pov === ProtopracticePOV.PupilsGroup && author?.id === userId;
};
