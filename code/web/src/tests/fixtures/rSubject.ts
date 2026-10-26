import { RSubject } from '../../types/Subject/remote/subject';
import { SubjectCategory } from '../../types/Subject/domain/subject';

/**
 * Remote subject fixture: a German natural-science subject.
 */
const rSubject = (overrides: Partial<RSubject> = {}): RSubject =>
    ({
        id: 1,
        documentId: 'subject-1',
        name: 'Mathematik',
        category: SubjectCategory.NaturalSciences,
        locale: 'de',
        ...overrides
    }) as unknown as RSubject;

export { rSubject };
