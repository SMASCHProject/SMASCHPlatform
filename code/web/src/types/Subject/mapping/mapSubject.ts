import { getLogger } from '../../../logger/logger';
import { RSubject } from '../remote/subject';
import { Subject, SubjectCategory } from '../domain/subject';
import { removeEmptyValues } from '../../../utils';

const logger = getLogger('mapping');

export const mapSubject = (rSubject?: RSubject): Subject | undefined => {
    if (!rSubject) return undefined;
    const { id, documentId, name, category, locale, localizations } = rSubject;

    if (!category) {
        logger.error({ subjectId: documentId, name }, 'Subject has no category');
        return undefined;
    }
    return {
        id,
        documentId,
        locale,
        name,
        category: category as SubjectCategory,
        localizations: mapSubjects(localizations)
    };
};

export const mapSubjects = (rSubjects?: RSubject[]): Subject[] => {
    if (!rSubjects) return [];
    return removeEmptyValues(rSubjects.map(mapSubject));
};
