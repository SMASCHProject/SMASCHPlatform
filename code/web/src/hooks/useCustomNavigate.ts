import { ROUTES } from '../../constants';
import { useNavigateTo } from './useNavigateTo';

interface useNavigationResult {
    buildProfilePath: (route: ROUTES.Profile, userId: number | string) => string;
    buildSchoolDetailsPath: (schoolId: string) => string;
    navigateToSchoolDetails: (schoolId: string) => void;
    navigateToSchoolMemberList: (schoolId: string) => void;
    navigateToUserProfile: (userId: number) => void;
}

const SCHOOL_ID = ':schoolId';
const USER_ID = ':userId';

export function useCustomNavigate(): useNavigationResult {
    const navigateTo = useNavigateTo();

    function buildProfilePath(route: ROUTES.Profile, userId: number | string) {
        return route.replace(USER_ID, userId.toString());
    }

    // As a path instead of a navigation: cards link to their target rather than jumping there
    // via onClick -- that is the only way they are reachable by keyboard.
    function buildSchoolDetailsPath(schoolId: string) {
        return ROUTES.SchoolDetails.replace(SCHOOL_ID, schoolId);
    }

    function navigateToSchoolDetails(schoolId: string) {
        navigateTo(buildSchoolDetailsPath(schoolId));
    }
    function navigateToSchoolMemberList(schoolId: string) {
        navigateTo(ROUTES.SchoolMembers.replace(SCHOOL_ID, schoolId));
    }

    function navigateToUserProfile(userId: number) {
        navigateTo(ROUTES.Profile.replace(USER_ID, userId.toString()));
    }

    return {
        buildProfilePath,
        buildSchoolDetailsPath,
        navigateToSchoolDetails,
        navigateToSchoolMemberList,
        navigateToUserProfile
    };
}
