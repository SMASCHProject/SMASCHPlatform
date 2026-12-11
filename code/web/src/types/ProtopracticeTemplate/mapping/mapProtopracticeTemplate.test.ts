import { mockLogger, rProtopracticeTemplate } from '../../../tests';
import {
    mapNestedProtopracticeTemplate,
    mapProtopracticeTemplate,
    mapProtopracticeTemplates
} from './mapProtopracticeTemplate';

describe('mapProtopracticeTemplate', () => {
    it('maps a template whose tabs were not populated', () => {
        expect(mapProtopracticeTemplate(rProtopracticeTemplate())).toEqual({
            id: 1,
            documentId: 'template-1',
            identifier: 'co-design',
            name: 'Co Design',
            tabs: []
        });
    });

    // The identifier drives the URL and the artwork, so a template without one is unusable.
    it('drops a template without an identifier', () => {
        expect(
            mapProtopracticeTemplate(rProtopracticeTemplate({ identifier: undefined }))
        ).toBeUndefined();
        // The id is necessary to follow up in production.
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ templateId: 'template-1' }),
            expect.any(String)
        );
    });

    it('leaves the dropped template out of the list', () => {
        const mapped = mapProtopracticeTemplates([
            rProtopracticeTemplate(),
            rProtopracticeTemplate({ id: 2, identifier: undefined })
        ]);

        expect(mapped).toHaveLength(1);
    });
});

describe('mapNestedProtopracticeTemplate', () => {
    it('maps identifier and name without tabs', () => {
        expect(mapNestedProtopracticeTemplate(rProtopracticeTemplate())).toEqual({
            id: 1,
            documentId: 'template-1',
            identifier: 'co-design',
            name: 'Co Design'
        });
    });

    it('returns undefined without an identifier', () => {
        expect(
            mapNestedProtopracticeTemplate(rProtopracticeTemplate({ identifier: undefined }))
        ).toBeUndefined();
    });
});
