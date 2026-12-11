import { renderWithProviders, screen } from '../../../tests';
import { BuildingBlockType, defaultContainerSettings } from '../../../types/BuildingBlock';
import { ProtopracticePOV } from '../../../types/Protopractice';
import { ProtopracticeTemplate } from '../../../types/ProtopracticeTemplate';
import { Tab } from '../../../types/Tab';
import { ProtopracticeTab } from './ProtopracticeTab';

const tab: Tab = {
    id: 1,
    documentId: 'tab-1',
    locale: 'de',
    identifier: 'die-pflanzenpost-2-paeckchen',
    tabLabel: 'Päckchen packen',
    isTeachersOnly: false,
    subtabs: [],
    content: [
        {
            id: 7,
            type: BuildingBlockType.PostItBoard,
            blockTitle: 'Das schicken wir euch',
            showQrCode: false,
            isTogether: false,
            postItContainer: [
                {
                    id: 1,
                    containerTitle: 'Im Päckchen',
                    settings: defaultContainerSettings,
                    postItSections: [{ id: 1, sectionTitle: 'Pflanzen', postIts: [] }]
                }
            ]
        }
    ]
};

const template: ProtopracticeTemplate = {
    id: 1,
    documentId: 'template-1',
    identifier: 'die-pflanzenpost',
    name: 'Die Pflanzenpost',
    tabs: [tab]
};

describe('ProtopracticeTab', () => {
    /**
     * The template preview has no user. The boards were left out there, so a tab with nothing
     * but a board ("Päckchen packen" in the example template "Die Pflanzenpost") showed up empty.
     */
    it('shows boards in the template preview, without a user', () => {
        renderWithProviders(
            <ProtopracticeTab
                protopractice={template}
                tab={tab}
                pov={ProtopracticePOV.Preview}
                hideTeacherTabs={false}
            />
        );

        expect(screen.getByText('Das schicken wir euch')).toBeInTheDocument();
        expect(screen.getByText('Im Päckchen')).toBeInTheDocument();
    });
});
