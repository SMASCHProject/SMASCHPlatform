import { RTab } from '../../types/Tab/remote/tab';

/**
 * Remote tab fixture: a valid default with the scalar core; `content` is left absent.
 */
const rTab = (overrides: Partial<RTab> = {}): RTab =>
    ({
        id: 1,
        documentId: 'tab-1',
        identifier: 'introduction',
        tabLabel: 'Einführung',
        isTeachersOnly: null,
        subtabsTitle: null,
        locale: 'de',
        ...overrides
    }) as unknown as RTab;

export { rTab };
