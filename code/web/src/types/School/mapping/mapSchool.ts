import { mapRFiles, mapRImages } from '../../../api/helpers';
import { getLogger } from '../../../logger/logger';
import { filterOnlyImagesAndVideos } from '../../../utils';
import { mapLanguages } from '../../Language';
import { mapNestedSchoolMembers, PrivacyLevel } from '../../User';
import { mapUserGeneratedContent } from '../../UserGeneratedContent/mapping/mapUserGeneratedContent';
import { School } from '../domain/school';
import { RSchool } from '../remote/school';

const logger = getLogger('mapping');

export const mapSchool = (rSchool: RSchool): School => {
    const {
        id,
        documentId,
        name,
        city,
        country,
        pupilCount,
        pupilMinAge,
        pupilMaxAge,
        website,
        profileVisibility,
        galleryImages,
        interests,
        interestsMedia,
        vision,
        visionMedia,
        motivation,
        motivationMedia,
        members,
        spokenLanguages,
        tandemSchools
    } = rSchool;

    if (!profileVisibility) throw new Error(`School ${name} is missing privacy level property!`);
    return {
        id,
        documentId,
        name,
        city,
        country,
        pupilCount,
        pupilMinAge: pupilMinAge ?? undefined,
        pupilMaxAge: pupilMaxAge ?? undefined,
        website: website ?? undefined,
        profileVisibility: profileVisibility as PrivacyLevel,
        interests: interests?.text
            ? interests.text.split(',').map((e) => ({
                  text: e.trim(),
                  lang: interests.lang
              }))
            : [],
        vision: vision ? mapUserGeneratedContent(vision) : undefined,
        motivation: motivation ? mapUserGeneratedContent(motivation) : undefined,
        galleryImages: mapRImages(galleryImages),
        interestsMedia: interestsMedia
            ? filterOnlyImagesAndVideos(mapRFiles([interestsMedia]))?.[0]
            : undefined,
        visionMedia: visionMedia
            ? filterOnlyImagesAndVideos(mapRFiles([visionMedia]))?.[0]
            : undefined,
        motivationMedia: motivationMedia
            ? filterOnlyImagesAndVideos(mapRFiles([motivationMedia]))?.[0]
            : undefined,
        members: mapNestedSchoolMembers(members),
        spokenLanguages: mapLanguages(spokenLanguages ?? []),
        tandemSchools: mapSchools(tandemSchools)
    };
};

/**
 * Maps a list, dropping and logging the records that cannot be mapped so one broken school does
 * not empty the whole overview. Use `mapSchool` for the school a page is about.
 */
export const mapSchools = (rSchools?: RSchool[]): School[] => {
    if (!rSchools) return [];

    return rSchools.flatMap((rSchool) => {
        try {
            return [mapSchool(rSchool)];
        } catch (e) {
            logger.error(
                { err: e, schoolId: rSchool.documentId },
                'Could not map school, dropped from the list'
            );
            return [];
        }
    });
};
