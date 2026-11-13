import { StackProps } from '@mui/material';
import { useSectionLink, useToggle } from '../../../../hooks';
import { User } from '../../../../types';
import { BBReflectionQuestions } from '../../../../types/BuildingBlock/domain/bb-reflection-questions';
import { ProtopracticePOV } from '../../../../types/Protopractice';
import { School } from '../../../../types/School';
import { QRCodeModal } from '../../qr-code-modal/QRCodeModal';
import { BuildingBlockIntroduction } from '../components/BuildingBlockIntroduction';
import { BuildingBlockContainer } from '../components/container/BuildingBlockContainer';
import { BuildingBlockWrapper } from '../styles';
import { RFContainerContent } from './RFContainerContent';

interface Props extends StackProps {
    tabId: string;
    block: BBReflectionQuestions;
    schools?: School[];
    pov: ProtopracticePOV;
    user?: User;
}

export const BuildingBlockReflectionQuestions = ({ tabId, block, schools, pov, user }: Props) => {
    const blockId = 'reflection_' + block.id;
    const sectionLink = useSectionLink(blockId);
    const { questionsContainer } = block;
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);

    if (questionsContainer.length === 0) return null;

    const isTogether = block.isTogether && questionsContainer.length === 1;
    const userIsFirstContainer = user?.school && schools ? user.school.id === schools[0].id : false;

    const firstContainer = (
        <RFContainerContent
            container={questionsContainer[0]}
            pov={pov}
            tabId={tabId}
            block={block}
            isUsersOwnContainer={userIsFirstContainer}
            isFirstContainer={true}
        />
    );
    const secondContainer =
        isTogether || questionsContainer.length !== 2 ? null : (
            <RFContainerContent
                container={questionsContainer[1]}
                pov={pov}
                tabId={tabId}
                block={block}
                isUsersOwnContainer={!userIsFirstContainer}
                isFirstContainer={false}
            />
        );

    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />
                <BuildingBlockContainer
                    isTogether={isTogether}
                    firstContainer={firstContainer}
                    secondContainer={secondContainer}
                />
            </BuildingBlockWrapper>

            <QRCodeModal
                isOpen={showQrCodeModal}
                close={() => toggleQRCodeModal(false)}
                sectionLink={sectionLink}
            />
        </>
    );
};
