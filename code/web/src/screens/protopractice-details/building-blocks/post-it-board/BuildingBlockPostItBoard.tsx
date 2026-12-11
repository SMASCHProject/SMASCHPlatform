'use client';

import { StackProps } from '@mui/material';
import { useSectionLink, useToggle } from '../../../../hooks';
import { User } from '../../../../types';
import { BBPostItBoard } from '../../../../types/BuildingBlock';
import { ProtopracticePOV } from '../../../../types/Protopractice';
import { School } from '../../../../types/School';
import { QRCodeModal } from '../../qr-code-modal/QRCodeModal';
import { BuildingBlockIntroduction } from '../components/BuildingBlockIntroduction';
import { BuildingBlockContainer } from '../components/container/BuildingBlockContainer';
import { BuildingBlockWrapper } from '../styles';
import { PostItBoardContainerContent } from './PostItBoardContainerContent';

interface Props extends StackProps {
    ppDocumentId: string;
    tabId: string;
    block: BBPostItBoard;
    schools?: School[];
    pov: ProtopracticePOV;
    user?: User;
}

export const BuildingBlockPostItBoard = ({
    ppDocumentId,
    tabId,
    block,
    schools,
    pov,
    user
}: Props) => {
    const [showQrCodeModal, toggleQRCodeModal] = useToggle(false);
    const { postItContainer, id } = block;

    const blockId = 'postit_' + id;
    const sectionLink = useSectionLink(blockId);

    if (postItContainer.length === 0) return null;

    const isTogether = block.isTogether && postItContainer.length === 1;

    const userIsFirstContainer = user?.school && schools ? user.school.id === schools[0].id : false;

    const firstContainer = (
        <PostItBoardContainerContent
            ppDocumentId={ppDocumentId}
            block={block}
            tabId={tabId}
            container={postItContainer[0]}
            user={user}
            isUsersOwnContainer={userIsFirstContainer}
            pov={pov}
            isFirstContainer={true}
        />
    );
    const secondContainer =
        isTogether || postItContainer.length !== 2 ? null : (
            <PostItBoardContainerContent
                ppDocumentId={ppDocumentId}
                block={block}
                tabId={tabId}
                container={postItContainer[1]}
                user={user}
                isUsersOwnContainer={!userIsFirstContainer}
                pov={pov}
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
