import { useState } from 'react';
import { approvePost } from '../../../../api/building-blocks/post/approvePost';
import { deletePostFromBoard } from '../../../../api/building-blocks/post/deletePost';
import { updatePostSettings } from '../../../../api/building-blocks/settings/postSettings';
import { useLocale, useToggle } from '../../../../hooks';
import { getLogger } from '../../../../logger/logger';
import { User } from '../../../../types';
import { BBContainerSettings, PostContainer, PostSection } from '../../../../types/BuildingBlock';
import { ProtopracticePOV } from '../../../../types/Protopractice';
import { canRemoveEntry, getCookieValue, getUserContainerPermissions } from '../../../../utils';
import { BuildingBlockContainerContent } from '../components/container/BuildingBlockContainerContent';
import { PostBoardCreatePost } from './post/PostBoardCreatePost';
import { PostBoardPost } from './post/PostBoardPost';

const logger = getLogger('postBoard');

type Props = {
    ppDocumentId: string;
    tabId: string;
    bbId: number;
    container: PostContainer;
    pov: ProtopracticePOV;
    user?: User;
    isUsersOwnContainer: boolean;
    isFirstContainer: boolean;
};

export const PostBoardContainerContent = ({
    ppDocumentId,
    tabId,
    bbId,
    container,
    pov,
    user,
    isFirstContainer,
    isUsersOwnContainer
}: Props) => {
    const { containerTitle, containerDescription, postSections, settings } = container;
    const { locale } = useLocale();
    const [currentPostSections, setPostSections] = useState<PostSection[]>(postSections);
    const [containerSettings, setContainerSettings] = useState<BBContainerSettings>(settings);
    const [shouldTranslatePosts, setShouldTranslatePosts] = useToggle(false);

    const { canEdit, canView } = getUserContainerPermissions(
        pov,
        isFirstContainer,
        isUsersOwnContainer,
        containerSettings
    );
    const translateLang = getCookieValue('translate_lang') || locale.toUpperCase();

    const canApprovePost = pov === ProtopracticePOV.Admin || pov === ProtopracticePOV.Member;

    const isPreview = pov === ProtopracticePOV.Preview;

    const afterCreate = (newSection: PostSection) => {
        setPostSections((prev) => {
            return [...prev].map((section) => {
                if (section.id === newSection.id) {
                    return newSection;
                }
                return section;
            });
        });
    };

    const handleDeletePost = async (postId: number, sectionId: number) => {
        const { success, error } = await deletePostFromBoard({
            locale,
            tabId,
            bbId,
            containerId: container.id,
            sectionId,
            postId
        });

        // deletePostFromBoard always resolves to a DeleteResult object, so checking the result
        // itself for truthiness never caught a failure -- the post disappeared from the UI even
        // on a 404 or 500 and came back on the next load.
        if (error || !success) {
            logger.error({ error }, 'Could not delete post');
            return;
        }

        setPostSections((prev) => {
            return [...prev].map((section) => {
                return {
                    ...section,
                    posts: section.posts.filter((post) => post.id !== postId)
                };
            });
        });
    };

    const handleApprovePost = async (postId: number, sectionId: number) => {
        if (!user?.id) return null;
        const { postSection, error } = await approvePost({
            locale,
            tabId,
            bbId,
            containerId: container.id,
            sectionId,
            postId
        });

        if (error) {
            logger.error({ err: error, postId, sectionId }, 'Could not approve post');
            return;
        }

        if (postSection) {
            setPostSections((prev) => {
                return prev.map((section) => {
                    if (section.id === postSection.id) {
                        return postSection;
                    }
                    return section;
                });
            });
        }
    };
    const onUpdateSettings = async (settings: BBContainerSettings) => {
        const newSettings = await updatePostSettings({
            locale,
            tabId,
            bbId,
            containerId: container.id,
            settings
        });

        if (newSettings.settings !== null) {
            setContainerSettings(newSettings.settings);
        }
    };

    const renderPosts = (section: PostSection) => {
        const { id, posts } = section;
        const showCreate = canEdit || isPreview;
        return (
            <>
                {showCreate && (
                    <PostBoardCreatePost
                        ppDocumentId={ppDocumentId}
                        tabId={tabId}
                        bbId={bbId}
                        containerId={container.id}
                        sectionId={id}
                        afterCreate={afterCreate}
                        isPreview={isPreview}
                    />
                )}
                {posts.map((post) => (
                    <PostBoardPost
                        key={post.id}
                        post={post}
                        tabId={tabId}
                        bbId={bbId}
                        containerId={container.id}
                        sectionId={id}
                        handleDeletePost={
                            !!user && canRemoveEntry(pov, user.id, post.author)
                                ? handleDeletePost
                                : undefined
                        }
                        isHidden={!canView}
                        onApprovePost={
                            canApprovePost && !post.isApproved ? handleApprovePost : undefined
                        }
                        shouldTranslatePost={shouldTranslatePosts}
                        translationLanguage={translateLang}
                    />
                ))}
            </>
        );
    };

    return (
        <BuildingBlockContainerContent
            pov={pov}
            title={containerTitle}
            description={containerDescription}
            sections={currentPostSections.map((section) => ({
                id: section.id,
                sectionTitle: section.sectionTitle,
                content: renderPosts(section)
            }))}
            settings={containerSettings}
            updateSettings={(settings) => onUpdateSettings(settings)}
            translateContent={() => setShouldTranslatePosts(true)}
        />
    );
};
