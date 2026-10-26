import { StackProps } from '@mui/material';
import { useSectionLink, useToggle } from '../../../../hooks';
import { BBPostBoard } from '../../../../types/BuildingBlock';
import { BuildingBlockWrapper } from '../styles';
import { QRCodeModal } from '../../qr-code-modal/QRCodeModal';
import { BuildingBlockIntroduction } from '../components/BuildingBlockIntroduction';
import { BuildingBlockContainer } from '../components/container/BuildingBlockContainer';
import { ProtopracticePOV } from '../../../../types/Protopractice';
import { PostBoardContainerContent } from './PostBoardContainerContent';
import { School } from '../../../../types/School';
import { User } from '../../../../types';

interface Props extends StackProps {
    ppDocumentId: string;
    tabId: string;
    block: BBPostBoard;
    schools?: School[];
    pov: ProtopracticePOV;
    user: User;
}

export const BuildingBlockPostBoard = ({
    ppDocumentId,
    tabId,
    block,
    schools,
    pov,
    user
}: Props) => {
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);

    const { postContainer, id } = block;
    const blockId = 'post_ ' + id;
    const sectionLink = useSectionLink(blockId);

    if (postContainer.length === 0 || !user) return null;

    const isTogether = block.isTogether && postContainer.length === 1;
    const userIsFirstContainer = user.school && schools ? user.school.id === schools[0].id : false;

    const leftContainer = (
        <PostBoardContainerContent
            ppDocumentId={ppDocumentId}
            container={postContainer[0]}
            pov={pov}
            tabId={tabId}
            bbId={block.id}
            user={user}
            isUsersOwnContainer={userIsFirstContainer}
            isFirstContainer={true}
        />
    );

    const rightContainer =
        isTogether || postContainer.length < 2 ? null : (
            <PostBoardContainerContent
                ppDocumentId={ppDocumentId}
                container={postContainer[1]}
                pov={pov}
                tabId={tabId}
                bbId={block.id}
                user={user}
                isUsersOwnContainer={!userIsFirstContainer}
                isFirstContainer={false}
            />
        );

    if (!leftContainer) return null;

    return (
        <>
            <BuildingBlockWrapper id={blockId}>
                <BuildingBlockIntroduction
                    {...block}
                    openQRCodeModal={() => toggleQRCodeModal(true)}
                />
                <BuildingBlockContainer
                    isTogether={isTogether}
                    firstContainer={leftContainer}
                    secondContainer={rightContainer}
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
