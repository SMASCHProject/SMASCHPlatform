import { FetchFailure, StrapiDocument } from '../../General';
import { Language } from '../../Language';
import { UploadedMedia, UploadType } from '../../Upload';
import { NestedSchoolMember, PrivacyLevel } from '../../User';
import { UserGeneratedContent } from '../../UserGeneratedContent/domain/userGeneratedContent';

export enum PupilCount {
    P0To50 = 'p_1-50',
    P50To100 = 'p_50-100',
    P100to200 = 'p_100-200',
    P200To300 = 'p_200-300',
    P300To400 = 'p_300-400',
    P400To500 = 'p_400-500',
    P500To800 = 'p_500-800',
    P800To1000 = 'p_800-1000',
    P1000To1500 = 'p_1000-1500',
    P1500To2000 = 'p_1500-2000',
    P2000To2500 = 'p_2000-2500',
    P2500To3000 = 'p_2500-3000',
    P3000To3500 = 'p_3000-3500',
    P3500To5000 = 'p_3500-5000',
    P5000Plus = 'p_5000+'
}

interface School extends StrapiDocument {
    name: string;
    city: string;
    country: string;
    pupilCount?: PupilCount;
    pupilMinAge?: number;
    pupilMaxAge?: number;
    website?: string;
    profileVisibility: PrivacyLevel;
    galleryImages: UploadedMedia<UploadType.Image>[];
    interests: UserGeneratedContent[];
    interestsMedia?: UploadedMedia<UploadType.Image | UploadType.Video>;
    vision?: UserGeneratedContent;
    visionMedia?: UploadedMedia<UploadType.Image | UploadType.Video>;
    motivation?: UserGeneratedContent;
    motivationMedia?: UploadedMedia<UploadType.Image | UploadType.Video>;
    members: NestedSchoolMember[];
    spokenLanguages: Language[];
    tandemSchools: School[];
}

type FetchSchoolsInternalResponse = {
    schools: School[];
    error?: Error;
};

type FetchSchoolInternalResponse = { school?: School } & FetchFailure;

// What the signup dropdown gets without a session: the CMS answers the API token with the name
// only (`SIGNUP_FIELDS` in its school controller).
type SignupSchool = Pick<School, 'id' | 'documentId' | 'name'>;

type FetchSignupSchoolsInternalResponse = {
    schools: SignupSchool[];
    error?: Error;
};

export type {
    School,
    SignupSchool,
    FetchSchoolInternalResponse,
    FetchSchoolsInternalResponse,
    FetchSignupSchoolsInternalResponse
};
