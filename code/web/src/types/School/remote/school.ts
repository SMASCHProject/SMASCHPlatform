import { CustomQueryOptions, StrapiQueryOptions } from '../../../utils';
import { StrapiDocument, StrapiRelations, RTimeStamps } from '../../General';
import { RLanguage } from '../../Language';
import { RFile } from '../../Upload';
import { PrivacyLevel, RUser } from '../../User';
import { RUserGeneratedContent } from '../../UserGeneratedContent/remote/userGeneratedContent';
import { PupilCount } from '../domain/school';

type RPupilCount = PupilCount;

interface RUnpopulatedSchoolAttributes extends StrapiDocument, RTimeStamps {
    name: string;
    city: string;
    country: string;
    pupilCount?: RPupilCount;
    pupilMinAge?: number | null;
    pupilMaxAge?: number | null;
    website: string | null;
    profileVisibility: PrivacyLevel;
    interests: RUserGeneratedContent | null;
    vision: RUserGeneratedContent | null;
    motivation: RUserGeneratedContent | null;
}

interface RPopulatedSchoolAttributes {
    members: RUser[];
    admins: RUser[];
    spokenLanguages: RLanguage[];
    tandemSchools: RSchool[];
    galleryImages: RFile[] | null;
    interestsMedia: RFile | null;
    visionMedia: RFile | null;
    motivationMedia: RFile | null;
}

interface RSchoolBody extends RUnpopulatedSchoolAttributes {
    spokenLanguages?: StrapiRelations;
    interestsMedia?: RFile | null;
}

type RSchool = StrapiDocument &
    RTimeStamps &
    RUnpopulatedSchoolAttributes &
    Partial<RPopulatedSchoolAttributes>;

export enum SchoolPopulation {
    Basic,
    Full
}

type SchoolQueryOptions = StrapiQueryOptions & {
    populateVariant?: SchoolPopulation;
};

export type { RSchool, SchoolQueryOptions, RSchoolBody };
