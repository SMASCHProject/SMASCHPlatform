import { StackProps } from '@mui/material';
import { usePath, useToggle } from '../../../../hooks';
import { BBReflectionQuestions } from '../../../../types/BuildingBlock/domain/bb-reflection-questions';
import { QRCodeModal } from '../../qr-code-modal/QRCodeModal';
import { BuildingBlockIntroduction } from '../components/BuildingBlockIntroduction';
import { BuildingBlockWrapper } from '../styles';
import { BuildingBlockContainer } from '../components/container/BuildingBlockContainer';
import { RFContainerContent } from './RFContainerContent';
import { School } from '../../../../types/School';
import { ProtopracticePOV } from '../../../../types/Protopractice';
import { User } from '../../../../types';

interface Props extends StackProps {
    tabId: string;
    block: BBReflectionQuestions;
    schools?: School[];
    pov: ProtopracticePOV;
    user: User;
}

export const BuildingBlockReflectionQuestions = ({ tabId, block, schools, pov, user }: Props) => {
    const path = usePath();
    const { questionsContainer } = block;
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);

    if (questionsContainer.length === 0) return null;

    const isTogether = block.isTogether && questionsContainer.length === 1;
    const userIsFirstContainer = user.school && schools ? user.school.id === schools[0].id : false;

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
            <BuildingBlockWrapper id='bb-reflection-questions'>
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
                sectionLink={path}
            />
        </>
    );
};
