import { useMemo, useState } from 'react';
import { fetchProtopractice } from '../../../api/protopractices/fetchProtopractices';
import { NestedSchoolMember, PupilsGroup } from '../../../types';
import { Protopractice } from '../../../types/Protopractice';
import { School } from '../../../types/School';
import { isPupilAccount } from '../../../utils';
import { getLogger } from '../../../logger/logger';

const logger = getLogger('usePPMembers');

export const useProtopracticeMembers = (protopractice: Protopractice) => {
    const [schools, setSchools] = useState<School[]>(protopractice.schools);
    const [members, setMembers] = useState<NestedSchoolMember[]>(protopractice.members);
    const [owners, setOwners] = useState<NestedSchoolMember[]>(protopractice.owners);

    // On failure both refreshers keep the last known state -- an empty list would wrongly claim
    // the protopractice has no members or schools.
    const refreshMembers = async () => {
        const {
            protopractice: fetchedProtopractice,
            error,
            notFound
        } = await fetchProtopractice(protopractice.documentId, {
            populate: ['base.members', 'base.members.school', 'base.owners']
        });

        if (error || notFound || !fetchedProtopractice) {
            logger.error(
                { err: error, notFound, protopracticeId: protopractice.documentId },
                'Could not refresh protopractice members'
            );
            return;
        }

        setMembers(fetchedProtopractice.members);
    };
    // Through the protopractice, not the school endpoint: a tandem school whose profile is only
    // visible to its own members stays hidden from the partner school there, but its members are
    // still needed to add participants. `base.schools.members` comes reduced by the CMS.
    const refreshSchools = async () => {
        const {
            protopractice: fetchedProtopractice,
            error,
            notFound
        } = await fetchProtopractice(protopractice.documentId, {
            populate: ['base.schools', 'base.schools.members']
        });

        if (error || notFound || !fetchedProtopractice) {
            logger.error(
                { err: error, notFound, protopracticeId: protopractice.documentId },
                'Could not refresh schools of the protopractice'
            );
            return;
        }

        // A protopractice is expected to have exactly two schools. If one is missing (e.g. a
        // tandem partner that was deleted), degrade like every other failure path here -- log and
        // keep the last-known schools.
        const fetchedSchools = fetchedProtopractice.schools;
        const [firstSchool, secondSchool] = protopractice.schools;
        const school1 = fetchedSchools.find((s) => s.documentId === firstSchool?.documentId);
        const school2 = fetchedSchools.find((s) => s.documentId === secondSchool?.documentId);
        if (!school1 || !school2) {
            logger.error(
                { protopracticeId: protopractice.documentId },
                'Could not refresh schools: a school of the protopractice is missing from the response'
            );
            return;
        }
        const sortedSchools: School[] = [school1, school2];
        setSchools(sortedSchools);
    };

    const { participatingTeachers, groupAccounts } = useMemo(() => {
        return members.reduce(
            (sortedMembers, member) => {
                if (isPupilAccount(member)) {
                    return {
                        ...sortedMembers,
                        groupAccounts: [...sortedMembers.groupAccounts, member]
                    };
                }
                if (owners.find((o) => o.id === member.id)) return sortedMembers;
                else
                    return {
                        ...sortedMembers,
                        participatingTeachers: [...sortedMembers.participatingTeachers, member]
                    };
            },
            {
                participatingTeachers: [] as NestedSchoolMember[],
                groupAccounts: [] as PupilsGroup[]
            }
        );
    }, [members, owners]);

    return {
        schools,
        owners,
        participatingTeachers,
        groupAccounts,
        refreshMembers,
        refreshSchools,
        setMembers,
        setOwners
    };
};
