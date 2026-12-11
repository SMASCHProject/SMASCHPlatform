import { RProtopracticeTemplate } from '../../types/ProtopracticeTemplate/remote/protopractice-template';

/**
 * Remote protopractice template fixture: the scalar core, with `tabs` left absent so a test opts
 * in via overrides.
 */
const rProtopracticeTemplate = (
    overrides: Partial<RProtopracticeTemplate> = {}
): RProtopracticeTemplate =>
    ({
        id: 1,
        documentId: 'template-1',
        identifier: 'co-design',
        name: 'Co Design',
        ...overrides
    }) as unknown as RProtopracticeTemplate;

export { rProtopracticeTemplate };
