import { NestedSchoolMember } from '../../User';
import { Protopractice } from '../domain/protopractice';
import {
    mapAddParticipantsUpdateToBody,
    mapMakeAdminUpdateToBody,
    mapMakeEditorUpdateToBody,
    mapNewTitleToUpdateToBody
} from './mapUpdateProtopracticeForm';

/*
The write side. makeStrapiRelations emits `{ set: [...] }`, so every body is a full replacement of
the relation -- whoever is missing from the list is disconnected in the CMS. A mapper that drops an
id here deletes a membership.
*/

const member = (id: number) => ({ id, documentId: `user-${id}` }) as NestedSchoolMember;

const owner = member(1);
const secondOwner = member(2);
const participant = member(3);
const secondParticipant = member(4);

const protopractice = (overrides: Partial<Protopractice> = {}) =>
    ({
        id: 100,
        documentId: 'pp-100',
        title: 'Tandem Beispielstadt/Musterstadt',
        owners: [owner, secondOwner],
        members: [participant, secondParticipant],
        schools: [{ id: 10 }, { id: 11 }],
        tabs: [],
        isFinished: false,
        ...overrides
    }) as unknown as Protopractice;

const ids = (relation: { set?: string[] }) => relation.set;

describe('mapMakeAdminUpdateToBody', () => {
    it('adds the user to the owners and takes them out of the members', () => {
        const body = mapMakeAdminUpdateToBody(protopractice(), participant);

        expect(ids(body.base.owners)).toEqual(['1', '2', '3']);
        expect(ids(body.base.members)).toEqual(['4']);
    });

    it('keeps title and schools untouched', () => {
        const body = mapMakeAdminUpdateToBody(protopractice(), participant);

        expect(body.base.title).toBe('Tandem Beispielstadt/Musterstadt');
        expect(ids(body.base.schools)).toEqual(['10', '11']);
    });
});

describe('mapMakeEditorUpdateToBody', () => {
    it('takes the user out of the owners', () => {
        const body = mapMakeEditorUpdateToBody(protopractice(), secondOwner);

        expect(ids(body.base.owners)).toEqual(['1']);
    });

    /*
    The counterpart to the admin case, and the one the member list shows locally:
    setMembers([...participatingTeachers, member]). The existing members have to survive the
    demotion -- with `set` semantics anyone left out here loses their membership.
    */
    it('adds the user to the existing members without dropping them', () => {
        const body = mapMakeEditorUpdateToBody(protopractice(), secondOwner);

        expect(ids(body.base.members)).toEqual(['3', '4', '2']);
    });
});

describe('mapAddParticipantsUpdateToBody', () => {
    it('appends the new users to the members and leaves the owners alone', () => {
        const body = mapAddParticipantsUpdateToBody(protopractice(), [member(5), member(6)]);

        expect(ids(body.base.members)).toEqual(['3', '4', '5', '6']);
        expect(ids(body.base.owners)).toEqual(['1', '2']);
    });
});

describe('mapNewTitleToUpdateToBody', () => {
    it('replaces only the title', () => {
        const body = mapNewTitleToUpdateToBody(protopractice(), 'Neuer Titel');

        expect(body.base.title).toBe('Neuer Titel');
        expect(ids(body.base.owners)).toEqual(['1', '2']);
        expect(ids(body.base.members)).toEqual(['3', '4']);
    });
});
