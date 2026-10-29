import { RProtopractice } from '../../types/Protopractice/remote/protopractice';
import { rOwner } from './rUser';

/**
 * Remote protopractice fixture: a populated `base` with one owner and the referenced template,
 * the minimum `mapProtopractice` accepts. `tabs` stays absent; opt in via overrides.
 */
const rProtopractice = (overrides: Partial<RProtopractice> = {}): RProtopractice =>
    ({
        id: 1,
        documentId: 'pp-1',
        isFinished: false,
        createdAt: '2026-01-02T10:00:00.000Z',
        updatedAt: '2026-01-03T10:00:00.000Z',
        publishedAt: null,
        base: {
            title: 'Tandem Beispielstadt/Musterstadt',
            owners: [rOwner()],
            members: [],
            schools: []
        },
        template: {
            id: 5,
            documentId: 'template-1',
            identifier: 'co-design',
            name: 'Co Design'
        },
        ...overrides
    }) as unknown as RProtopractice;

export { rProtopractice };
