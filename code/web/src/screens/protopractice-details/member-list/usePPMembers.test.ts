import { act, renderHook } from '@testing-library/react';
import { fetchProtopractice } from '../../../api/protopractices/fetchProtopractices';
import { AccountType, NestedSchoolMember, PrivacyLevel, SchoolEditRights } from '../../../types';
import { Protopractice } from '../../../types/Protopractice';
import { School } from '../../../types/School';
import { mockLogger } from '../../../tests';
import { useProtopracticeMembers } from './usePPMembers';

/*
 * Locks down usePPMembers:
 * - the members/owners partition into participatingTeachers vs groupAccounts (isPupilAccount is
 *   checked first, so a pupil account that is also listed as an owner still ends up in
 *   groupAccounts rather than being excluded),
 * - refreshMembers/refreshSchools keep the last-known state on any failure instead of wiping it
 *   to empty (a naive "just setMembers([])" would wrongly claim the protopractice has no
 *   members/schools),
 * - the FRAGILITY around `protopractice.schools[0]`/`[1]`: refreshSchools assumes there are
 *   always exactly two schools and throws instead of degrading gracefully when there are fewer.
 *   See the "known bug" describe block at the bottom.
 */

jest.mock('../../../api/protopractices/fetchProtopractices', () => ({
    fetchProtopractice: jest.fn()
}));

const fetchProtopracticeMock = fetchProtopractice as jest.Mock;

const buildMember = (
    id: number,
    overrides: Partial<NestedSchoolMember> = {}
): NestedSchoolMember => ({
    id,
    documentId: `member-${id}`,
    type: AccountType.Teacher,
    email: `member-${id}@example.com`,
    username: `Member ${id}`,
    schoolEditRights: SchoolEditRights.Member,
    profileVisibility: PrivacyLevel.School,
    allowedToContact: PrivacyLevel.School,
    hasSeenWelcome: true,
    spokenLanguages: [],
    ...overrides
});

const buildGroupAccount = (id: number, overrides: Partial<NestedSchoolMember> = {}) =>
    buildMember(id, { type: AccountType.Pupils, ...overrides });

const buildSchool = (id: number, overrides: Partial<School> = {}): School => ({
    id,
    documentId: `school-${id}`,
    name: `School ${id}`,
    city: 'Berlin',
    country: 'DE',
    profileVisibility: PrivacyLevel.School,
    galleryImages: [],
    interests: [],
    members: [],
    spokenLanguages: [],
    tandemSchools: [],
    ...overrides
});

const buildProtopractice = (overrides: Partial<Protopractice> = {}): Protopractice => ({
    id: 1,
    documentId: 'pp-1',
    title: 'Protopractice',
    owners: [],
    members: [],
    schools: [buildSchool(1), buildSchool(2)],
    tabs: [],
    isFinished: false,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    publishedAt: new Date('2024-01-01T00:00:00.000Z'),
    ...overrides
});

beforeEach(() => {
    fetchProtopracticeMock.mockReset();
});

describe('participatingTeachers / groupAccounts partition', () => {
    it('puts pupil accounts into groupAccounts and non-owner members into participatingTeachers', () => {
        const teacher = buildMember(1);
        const owner = buildMember(2);
        const pupilGroup = buildGroupAccount(3);
        const protopractice = buildProtopractice({
            members: [teacher, owner, pupilGroup],
            owners: [owner]
        });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        expect(result.current.participatingTeachers).toEqual([teacher]);
        expect(result.current.groupAccounts).toEqual([pupilGroup]);
    });

    it('classifies an owner who is a pupil account as a group account, not as an excluded teacher', () => {
        const pupilOwner = buildGroupAccount(1);
        const protopractice = buildProtopractice({
            members: [pupilOwner],
            owners: [pupilOwner]
        });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        expect(result.current.groupAccounts).toEqual([pupilOwner]);
        expect(result.current.participatingTeachers).toEqual([]);
    });

    it('recomputes the partition when setOwners changes', () => {
        const teacher = buildMember(1);
        const protopractice = buildProtopractice({ members: [teacher], owners: [] });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));
        expect(result.current.participatingTeachers).toEqual([teacher]);

        act(() => result.current.setOwners([teacher]));

        expect(result.current.participatingTeachers).toEqual([]);
    });
});

describe('refreshMembers', () => {
    it('replaces members on success', async () => {
        const oldMember = buildMember(1);
        const newMember = buildMember(2);
        const protopractice = buildProtopractice({ members: [oldMember] });
        fetchProtopracticeMock.mockResolvedValue({
            protopractice: buildProtopractice({ members: [newMember] })
        });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshMembers();
        });

        expect(result.current.participatingTeachers).toEqual([newMember]);
        expect(fetchProtopracticeMock).toHaveBeenCalledWith(protopractice.documentId, {
            populate: ['base.members', 'base.members.school', 'base.owners']
        });
    });

    it('keeps last-known members and logs when the fetch errors', async () => {
        const oldMember = buildMember(1);
        const protopractice = buildProtopractice({ members: [oldMember] });
        fetchProtopracticeMock.mockResolvedValue({ error: { message: 'boom' } });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshMembers();
        });

        expect(result.current.participatingTeachers).toEqual([oldMember]);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ protopracticeId: protopractice.documentId }),
            'Could not refresh protopractice members'
        );
    });

    it('keeps last-known members and logs when the protopractice is notFound', async () => {
        const oldMember = buildMember(1);
        const protopractice = buildProtopractice({ members: [oldMember] });
        fetchProtopracticeMock.mockResolvedValue({ notFound: true });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshMembers();
        });

        expect(result.current.participatingTeachers).toEqual([oldMember]);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ notFound: true }),
            'Could not refresh protopractice members'
        );
    });

    it('keeps last-known members and logs when the protopractice is missing despite no error/notFound flag', async () => {
        const oldMember = buildMember(1);
        const protopractice = buildProtopractice({ members: [oldMember] });
        fetchProtopracticeMock.mockResolvedValue({});

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshMembers();
        });

        expect(result.current.participatingTeachers).toEqual([oldMember]);
        expect(mockLogger().error).toHaveBeenCalled();
    });
});

describe('refreshSchools', () => {
    it('sorts the fetched schools into [school1, school2] regardless of response order', async () => {
        const school1 = buildSchool(1);
        const school2 = buildSchool(2);
        const protopractice = buildProtopractice({ schools: [school1, school2] });
        const updatedSchool1 = { ...school1, name: 'Updated 1' };
        const updatedSchool2 = { ...school2, name: 'Updated 2' };
        // response order reversed on purpose to prove the hook re-sorts, not just passes through
        fetchProtopracticeMock.mockResolvedValue({
            protopractice: buildProtopractice({ schools: [updatedSchool2, updatedSchool1] })
        });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshSchools();
        });

        expect(result.current.schools).toEqual([updatedSchool1, updatedSchool2]);
        // Through the protopractice: the school endpoint may hide a tandem school from its
        // partner, and its members are needed to add participants.
        expect(fetchProtopracticeMock).toHaveBeenCalledWith(protopractice.documentId, {
            populate: ['base.schools', 'base.schools.members']
        });
    });

    it('keeps last-known schools and logs when the fetch errors', async () => {
        const school1 = buildSchool(1);
        const school2 = buildSchool(2);
        const protopractice = buildProtopractice({ schools: [school1, school2] });
        fetchProtopracticeMock.mockResolvedValue({ error: { message: 'boom' } });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshSchools();
        });

        expect(result.current.schools).toEqual([school1, school2]);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ protopracticeId: protopractice.documentId }),
            'Could not refresh schools of the protopractice'
        );
    });

    it('keeps last-known schools and logs when the protopractice comes back with one school', async () => {
        const school1 = buildSchool(1);
        const school2 = buildSchool(2);
        const protopractice = buildProtopractice({ schools: [school1, school2] });
        fetchProtopracticeMock.mockResolvedValue({
            protopractice: buildProtopractice({ schools: [school1] })
        });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshSchools();
        });

        expect(result.current.schools).toEqual([school1, school2]);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ protopracticeId: protopractice.documentId }),
            'Could not refresh schools: a school of the protopractice is missing from the response'
        );
    });

    it('keeps last-known schools and logs when a fetched school is missing from the response', async () => {
        const school1 = buildSchool(1);
        const school2 = buildSchool(2);
        const protopractice = buildProtopractice({ schools: [school1, school2] });
        const otherSchool = buildSchool(99);
        // same count as expected, but doesn't include school2 -> the school2 lookup fails
        fetchProtopracticeMock.mockResolvedValue({
            protopractice: buildProtopractice({ schools: [school1, otherSchool] })
        });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshSchools();
        });

        expect(result.current.schools).toEqual([school1, school2]);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ protopracticeId: protopractice.documentId }),
            'Could not refresh schools: a school of the protopractice is missing from the response'
        );
    });
});

describe('regression: refreshSchools degrades instead of crashing when fewer than two schools are returned', () => {
    // `protopractice.schools[0]`/`[1]` used to be read unconditionally in the success branch.
    // Nothing in the domain type (`schools: School[]`) or the mapper (`mapProtopracticeBase` in
    // types/Protopractice/mapping/mapProtopractice.ts) enforces a length of two -- an incomplete
    // or partially-deleted protopractice can plausibly have fewer. The only caller
    // (MemberList.tsx) fires `refreshSchools()` without awaiting or catching it, so a crash here
    // would surface as an unhandled promise rejection instead of the caught-and-logged failure
    // every other path in this hook produces.
    //
    // Zero schools happens to be SAFE: `Array.prototype.find` never invokes its predicate on an
    // empty array, so `protopractice.schools[0]`/`[1]` are never dereferenced and the hook falls
    // through to the normal "school missing from response" log-and-keep path. Exactly ONE school
    // used to NOT be safe: `fetchedSchools` then has one element, `.find` calls the predicate
    // once, and reading `protopractice.schools[1].documentId` threw because index 1 was
    // undefined -- the plausible real-world case (a protopractice whose second/tandem school was
    // deleted or never populated). The source now destructures `protopractice.schools` with
    // optional chaining (`firstSchool?.documentId`), so it degrades like every other failure path
    // here instead of throwing. These two tests lock that down.

    it('keeps last-known (empty) schools and logs when there are no schools at all', async () => {
        const protopractice = buildProtopractice({ schools: [] });
        fetchProtopracticeMock.mockResolvedValue({
            protopractice: buildProtopractice({ schools: [] })
        });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshSchools();
        });

        expect(result.current.schools).toEqual([]);
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ protopracticeId: protopractice.documentId }),
            'Could not refresh schools: a school of the protopractice is missing from the response'
        );
    });

    // Regression lock: a protopractice with exactly one school used to crash here --
    // `fetchedSchools` had one element, `.find` ran its predicate for the second school, and
    // reading `protopractice.schools[1].documentId` threw a TypeError that the caller
    // (MemberList.tsx, which does not await or catch refreshSchools) turned into an uncaught
    // rejection. It now degrades like every other failure path: keep the last-known schools and
    // log, no throw.
    it('gracefully keeps last-known schools and logs instead of crashing when only one school is present', async () => {
        const school1 = buildSchool(1);
        const protopractice = buildProtopractice({ schools: [school1] });
        fetchProtopracticeMock.mockResolvedValue({
            protopractice: buildProtopractice({ schools: [school1] })
        });

        const { result } = renderHook(() => useProtopracticeMembers(protopractice));

        await act(async () => {
            await result.current.refreshSchools();
        });

        expect(result.current.schools).toEqual([school1]);
        expect(mockLogger().error).toHaveBeenCalled();
    });
});
