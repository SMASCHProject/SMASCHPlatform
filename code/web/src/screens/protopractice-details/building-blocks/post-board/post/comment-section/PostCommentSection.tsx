import { ExpandLess, ExpandMore } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { addCommentToPost } from '../../../../../../api/building-blocks/post/addComment';
import {
    CommentEntry,
    CommentInput,
    SMASCHSnackbar,
    TextButton
} from '../../../../../../components';
import { useLocale, useTheme, useToggle, useUser } from '../../../../../../hooks';
import { useTranslateTexts } from '../../../../../../hooks/useTranslate';
import { getLogger } from '../../../../../../logger/logger';
import { Column, Row } from '../../../../../../styles';
import { Post } from '../../../../../../types/BuildingBlock';
import { setLanguageForUGC } from '../../../../../../utils/translate';

const logger = getLogger('postComment');

type Props = {
    post: Post;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    shouldTranslatePost?: boolean;
    translationLanguage: string;
};

export const PostCommentSection = ({
    post,
    tabId,
    bbId,
    containerId,
    sectionId,
    shouldTranslatePost = false,
    translationLanguage
}: Props) => {
    const t = useTranslations('general');
    const t_pp = useTranslations('pp');
    const { user } = useUser();
    const [showCommentInput, toggleCommentInput] = useToggle();
    const [answersVisible, setAnswersVisible] = useState(0);
    const [currentPost, setCurrentPost] = useState<Post>(post);
    const { locale } = useLocale();

    const { colors } = useTheme();
    const {
        translatedTexts: translatedComments,
        setShouldTranslate: setShouldTranslateComments,
        translationError,
        setTranslationError
    } = useTranslateTexts(
        post.comments.map((comment) => comment.answerText),
        translationLanguage
    );

    const commentsToShow = useMemo(
        () =>
            currentPost.comments.map((comment, index) => ({
                ...comment,
                answerText: {
                    ...comment.answerText,
                    text: translatedComments[index] ?? comment.answerText?.text
                }
            })),
        [currentPost.comments, translatedComments]
    );

    useEffect(() => {
        if (shouldTranslatePost && post.comments.length > 0) {
            setShouldTranslateComments(true);
        }
    }, [shouldTranslatePost]);

    const comments = commentsToShow;
    const showAnswers = answersVisible > 0;
    const canToggleMoreComments = comments.length > answersVisible;

    const visibleComments = useMemo(
        () => comments.slice(0, answersVisible),
        [comments, answersVisible]
    );

    if (!user || !currentPost.author) return null;

    const onSubmitComment = async (comment: string) => {
        try {
            const res = await addCommentToPost({
                locale,
                tabId,
                bbId,
                containerId,
                sectionId,
                authorId: user.id,
                postId: currentPost.id,
                comment: await setLanguageForUGC({ text: comment })
            });
            if (res.error) {
                logger.error({ err: res.error, postId: currentPost.id }, 'Could not add comment');
                return;
            }
            if (res.updatedPost) {
                setCurrentPost(res.updatedPost);
            }
        } catch (error) {}
    };

    return (
        <Column>
            <Row stretch>
                {comments.length > 0 ? (
                    <TextButton
                        icon={showAnswers ? <ExpandLess /> : <ExpandMore />}
                        label={
                            showAnswers
                                ? t_pp('hide_comments', { count: comments.length })
                                : t_pp('show_comments', { count: comments.length })
                        }
                        onClick={() => {
                            setAnswersVisible(showAnswers ? 0 : 10);
                            toggleCommentInput(false);
                        }}
                    />
                ) : (
                    <Stack />
                )}

                <TextButton
                    label={t('comment')}
                    onClick={() => {
                        toggleCommentInput();
                        if (!showAnswers) setAnswersVisible(10);
                    }}
                />
            </Row>
            <Column px={1}>
                {showCommentInput && showAnswers && (
                    <CommentInput
                        author={currentPost.author}
                        onSubmitComment={onSubmitComment}
                        mt={2}
                    />
                )}
                {showAnswers &&
                    visibleComments.map((c, i) => (
                        <CommentEntry
                            key={c.id}
                            comment={c}
                            isLastEntry={i === visibleComments.length - 1}
                        />
                    ))}
            </Column>
            {showAnswers && canToggleMoreComments && (
                <TextButton
                    label={t_pp('more_comments')}
                    onClick={() => setAnswersVisible((visibleAnswers) => visibleAnswers + 10)}
                    sx={{ alignSelf: 'center' }}
                />
            )}
            <SMASCHSnackbar
                isOpen={translationError}
                toggleIsOpen={() => setTranslationError(false)}
                message={t('translation_error')}
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </Column>
    );
};
