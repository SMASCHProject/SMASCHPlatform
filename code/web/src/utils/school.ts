import { PupilCount, School } from '../types/School';
import { PrivacyLevel, User } from '../types/User';
import { isAdmin } from './user';

export const mapPupilCountToLabel = (pupilCount: PupilCount) => {
    switch (pupilCount) {
        case PupilCount.P0To50:
            return '0 - 50';
        case PupilCount.P50To100:
            return '50 - 100';
        case PupilCount.P100to200:
            return '100 - 200';
        case PupilCount.P200To300:
            return '200 - 300';
        case PupilCount.P300To400:
            return '300 - 400';
        case PupilCount.P400To500:
            return '400 - 500';
        case PupilCount.P500To800:
            return '500 - 800';
        case PupilCount.P800To1000:
            return '800 - 1000';
        case PupilCount.P1000To1500:
            return '1000 - 1500';
        case PupilCount.P1500To2000:
            return '1500 - 2000';
        case PupilCount.P2000To2500:
            return '2000 - 2500';
        case PupilCount.P2500To3000:
            return '2500 - 3000';
        case PupilCount.P3000To3500:
            return '3000 - 3500';
        case PupilCount.P3500To5000:
            return '3500 - 5000';
        case PupilCount.P5000Plus:
            return '5000+';
    }
};

const isMemberOfSchool = (user: User, school: School) =>
    !!(
        school.members.find((member) => member.documentId === user.documentId) ||
        user.school?.documentId === school.documentId
    );

const isMemberOfTandemschool = (user: User, school: School) =>
    !!school.tandemSchools.find(
        (tandemSchool) => tandemSchool.documentId === user.school?.documentId
    );

export const userCanViewSchool = (user: User, school: School) => {
    const userIsAdmin = isAdmin(user);
    if (userIsAdmin) return true;
    const userIsMember = isMemberOfSchool(user, school);
    const userIsMemberOfTandem = isMemberOfTandemschool(user, school);
    // members can always see their school
    if (userIsMember) return true;

    if (userIsMemberOfTandem) {
        // If school is only visible to their members, return false for tandem members
        if (school.profileVisibility === PrivacyLevel.School) return false;
        // otherwise, tandem school members can see the school
        else return true;
    }
    // if the viewer has no connection to the school, it's only visible if it's public
    else return school.profileVisibility === PrivacyLevel.Everybody;
};
