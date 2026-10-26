import { getLogger } from '../../../logger/logger';
import { mapTimeStampAttributes } from '../../General/mapping/mapTimestamps';
import { mapNestedProtopracticeTemplate } from '../../ProtopracticeTemplate/mapping/mapProtopracticeTemplate';
import { mapSchool } from '../../School';
import { mapTabs } from '../../Tab';
import { mapNestedSchoolMembers } from '../../User';
import { Protopractice } from '../domain/protopractice';
import { RProtopractice, RProtopracticeBase } from '../remote/protopractice';

const logger = getLogger('mapping');

// The schools are the tandem pair, read by position in the UI -- not a collection to drop from.
// A broken school fails the protopractice.
const mapTandemPair = (schools: RProtopracticeBase['schools']) => schools?.map(mapSchool) ?? [];

const mapProtopracticeBase = (
    rProtopracticeBase: RProtopracticeBase,
    documentId: string,
    isSummary: boolean
) => {
    const { title, owners, members, schools } = rProtopracticeBase;

    // A summary leaves the people out on purpose.
    if (isSummary) {
        return { title, owners: [], members: [], schools: mapTandemPair(schools) };
    }

    // Without an owner nobody may administer the protopractice; that is a broken record, not an
    // empty one.
    if (!owners || owners.length === 0) {
        throw new Error(`Protopractice ${documentId} ("${title}") has no owner`);
    }

    return {
        title,
        owners: mapNestedSchoolMembers(owners),
        members: mapNestedSchoolMembers(members),
        schools: mapTandemPair(schools)
    };
};

/**
 * Maps the aggregate a protopractice page is about, so incomplete data throws.
 * The nested mappers throw on their own; nothing is caught here so a page
 * shows an error instead of a missing record. Use `mapProtopractices` for a list.
 */
export const mapProtopractice = (rProtopractice: RProtopractice): Protopractice => {
    const { id, documentId, base, tabs, template, isFinished, isSummary, ...timestampAttributes } =
        rProtopractice;

    if (!base) {
        throw new Error(`Could not map protopractice ${documentId}: base was not populated`);
    }

    return {
        ...mapTimeStampAttributes(timestampAttributes),
        id,
        documentId,
        ...mapProtopracticeBase(base, documentId, !!isSummary),
        template: template ? mapNestedProtopracticeTemplate(template) : undefined,
        isFinished,
        tabs: mapTabs(tabs),
        ...(isSummary ? { isSummary } : {})
    };
};

/**
 * Maps a list, dropping and logging the records that cannot be mapped so one broken protopractice
 * does not empty the whole overview.
 */
export const mapProtopractices = (rProtopractices?: RProtopractice[]): Protopractice[] => {
    if (!rProtopractices) return [];

    return rProtopractices.flatMap((rProtopractice) => {
        try {
            return [mapProtopractice(rProtopractice)];
        } catch (e) {
            logger.error(
                { err: e, protopracticeId: rProtopractice.documentId },
                'Could not map protopractice, dropped from the list'
            );
            return [];
        }
    });
};
