'use client';

import { useState } from 'react';
import { addPostItToBoard } from '../../../../api/building-blocks/postit/addPostit';
import { approvePostIt } from '../../../../api/building-blocks/postit/approvePostit';
import { deletePostItFromBoard } from '../../../../api/building-blocks/postit/deletePostit';
import { uploadImageToPostit } from '../../../../api/building-blocks/postit/uploadImage';
import { updatePostitSettings } from '../../../../api/building-blocks/settings/postitSettings';
import { useLocale, useToggle } from '../../../../hooks';
import { getLogger } from '../../../../logger/logger';
import { WrapContainer } from '../../../../styles';
import { User } from '../../../../types';
import {
    BBContainerSettings,
    BBPostItBoard,
    PostIt,
    PostItContainer,
    PostItSection
} from '../../../../types/BuildingBlock';
import { ProtopracticePOV } from '../../../../types/Protopractice';
import { canRemoveEntry, getCookieValue, isPupilAccount } from '../../../../utils';
import { getUserContainerPermissions } from '../../../../utils/protopractices';
import { getLanguageOfUGC } from '../../../../utils/translate';
import { BuildingBlockContainerContent } from '../components/container/BuildingBlockContainerContent';
import { StickyNote } from './StickyNote';

const logger = getLogger('postItBoard');

type Props = {
    ppDocumentId: string;
    container: PostItContainer;
    user?: User;
    tabId: string;
    block: BBPostItBoard;
    isUsersOwnContainer: boolean;
    isFirstContainer: boolean;
    pov: ProtopracticePOV;
};

export const PostItBoardContainerContent = ({
    ppDocumentId,
    container,
    user,
    tabId,
    block,
    isUsersOwnContainer,
    pov,
    isFirstContainer
}: Props) => {
    const { containerTitle, containerDescription, settings } = container;

    const [shouldTranslatePostIts, setShouldTranslatePostIts] = useToggle(false);
    const [postItSections, setPostItSections] = useState<PostItSection[]>(container.postItSections);
    const [containerSettings, setContainerSettings] = useState<BBContainerSettings>(settings);
    const { locale } = useLocale();

    const translateLang = getCookieValue('translate_lang') || locale.toUpperCase();

    const { canEdit, canView } = getUserContainerPermissions(
        pov,
        isFirstContainer,
        isUsersOwnContainer,
        settings
    );
    const isPreview = pov === ProtopracticePOV.Preview;
    /*
        If the user wants to create an Image-Postit, we need to upload the image, 
        move it into a folder and set the image url to the postit.
    */
    const onSubmitPost = async (sectionId: number, text?: string, file?: File) => {
        if (!user?.id) return null;

        let imageUrl: string | undefined = undefined;

        if (file) {
            const imageData = new FormData();
            imageData.append('file', file);
            imageData.append('ppDocumentId', ppDocumentId);
            const uploadedUrl = await uploadImageToPostit(imageData);

            if (uploadedUrl) {
                imageUrl = uploadedUrl;
            }
        }

        const postit = text
            ? {
                  text,
                  lang: await getLanguageOfUGC(text)
              }
            : imageUrl;

        if (!postit) {
            logger.warn({ blockId: block.id }, 'Post-it is empty');
            return;
        }
        const { postItSection, error } = await addPostItToBoard({
            locale,
            tabId,
            bbId: block.id,
            containerId: container.id,
            sectionId: sectionId,
            authorId: user.id,
            postit,
            isApproved: !isPupilAccount(user)
        });

        if (error) {
            logger.error(
                { err: error, blockId: block.id, sectionId },
                'Could not add post-it to board'
            );
            return;
        }

        if (postItSection !== null) {
            setPostItSections((prev) => {
                return [...prev].map((section) => {
                    if (section.id === postItSection.id) {
                        return postItSection;
                    }
                    return section;
                });
            });
        }
    };

    const onApprovePostIt = async (sectionId: number, postItId: number) => {
        if (!user?.id) return null;
        const { postItSection, error } = await approvePostIt({
            locale,
            tabId,
            bbId: block.id,
            containerId: container.id,
            sectionId: sectionId,
            postItId
        });

        if (error) {
            logger.error({ err: error, blockId: block.id, postItId }, 'Could not approve post-it');
            return;
        }

        if (postItSection) {
            setPostItSections((prev) => {
                return [...prev].map((section) => {
                    if (section.id === postItSection.id) {
                        return postItSection;
                    }
                    return section;
                });
            });
        }
    };

    const onDeletePostIt = async (sectionId: number, postItId: number) => {
        const { success, error } = await deletePostItFromBoard({
            locale,
            tabId,
            bbId: block.id,
            containerId: container.id,
            sectionId,
            postItId
        });

        // deletePostItFromBoard always resolves to a DeleteResult object, so checking the result
        // itself for truthiness never caught a failure -- the post-it disappeared from the UI even
        // on a 404 or 500 and came back on the next load.
        if (error || !success) {
            logger.error({ error }, 'Could not delete post-it');
            return;
        }

        setPostItSections((prev) => {
            return prev.map((section) => {
                if (section.id === sectionId) {
                    return {
                        ...section,
                        postIts: section.postIts.filter((postIt) => postIt.id !== postItId)
                    };
                }
                return section;
            });
        });
    };

    const onUpdateSettings = async (settings: BBContainerSettings) => {
        const newSettings = await updatePostitSettings({
            locale,
            tabId,
            bbId: block.id,
            containerId: container.id,
            settings
        });

        if (newSettings.settings !== null) {
            setContainerSettings(newSettings.settings);
        }
    };

    const renderStickyNote = (postIt: PostIt, id: number) => {
        const canApprove =
            (pov === ProtopracticePOV.Admin || pov === ProtopracticePOV.Member) &&
            !postIt.isApproved &&
            containerSettings.isAdminConfirm;
        return (
            <StickyNote
                key={postIt.id}
                postIt={postIt}
                onDeletePost={
                    !!user && canRemoveEntry(pov, user.id, postIt.author)
                        ? (value) => onDeletePostIt(id, value)
                        : undefined
                }
                onApprovePostIt={canApprove ? (value) => onApprovePostIt(id, value) : undefined}
                shouldTranslatePostIts={shouldTranslatePostIts}
                translationLanguage={translateLang}
                needsAdminApprove={containerSettings.isAdminConfirm}
                isHidden={!canView}
            />
        );
    };

    const renderEmptyStickyNote = (id: number, isText: boolean) => {
        return (
            <StickyNote
                key={`empty_${isText ? 'text' : 'image'}_sticky${id}`}
                onSubmitPostText={isText ? (value) => onSubmitPost(id, value) : undefined}
                onSubmitPostImage={
                    !isText ? (value) => onSubmitPost(id, undefined, value) : undefined
                }
                shouldTranslatePostIts={shouldTranslatePostIts}
                translationLanguage={translateLang}
                disabled={isPreview}
            />
        );
    };

    return (
        <BuildingBlockContainerContent
            pov={pov}
            title={containerTitle}
            description={containerDescription}
            sections={postItSections.map(({ id, sectionTitle, postIts }) => ({
                id,
                sectionTitle,
                content: (
                    <WrapContainer pb={3} gap={2} key={id}>
                        {postIts.map((postIt) => renderStickyNote(postIt, id))}
                        {(canEdit || isPreview) && (
                            <>
                                {renderEmptyStickyNote(id, true)}
                                {renderEmptyStickyNote(id, false)}
                            </>
                        )}
                    </WrapContainer>
                )
            }))}
            settings={containerSettings}
            updateSettings={(settings) => onUpdateSettings(settings)}
            translateContent={() => setShouldTranslatePostIts(true)}
        />
    );
};
