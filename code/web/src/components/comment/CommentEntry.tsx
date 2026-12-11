'use client';

import { Body1, Body2 } from '../../styles';
import { CommentContainer, CommentRow, DeletedComment } from './styles';
import { useTranslations } from 'next-intl';
import { useBreakpoint, useToggle, useUser } from '../../hooks';
import { CommentInput } from './comment-input/CommentInput';
import { CommentEditMenu } from './comment-edit-menu/CommentEditMenu';
import { DELETED_COMMENT } from '../../../constants';
import { CommentInfo } from './comment-info/CommentInfo';
import { Answer } from '../../types/BuildingBlock';
import { isExpanded } from '../../types';
import { CircularProgress, Stack } from '@mui/material';

type Props = {
    comment: Answer;
    isLastEntry?: boolean;
    onDelete?: (comment: Answer) => void;
    onUpdate?: (comment: Answer) => void;
};

export const CommentEntry = ({ comment, isLastEntry = false, onDelete, onUpdate }: Props) => {
    const t = useTranslations('pp');
    const breakpoint = useBreakpoint();
    const { user } = useUser();
    const [inEditMode, toggleEditMode] = useToggle();

    const { answerText } = comment;

    if (!user)
        return (
            <Stack justifyContent='center' alignItems='center' p={2}>
                <CircularProgress size={10} />
            </Stack>
        );

    const canEdit = !!onDelete || !!onUpdate;

    const isDeletedComment = answerText.text === DELETED_COMMENT;

    return (
        <CommentContainer isLastEntry={isLastEntry}>
            {inEditMode ? (
                <CommentInput
                    author={user}
                    onSubmitComment={(text) => {
                        onUpdate?.({ ...comment, answerText: { text } });
                        toggleEditMode();
                    }}
                    initialValue={comment.answerText.text}
                />
            ) : (
                <CommentRow id={comment.id.toString()} canEdit={canEdit}>
                    <CommentInfo author={comment.author} date={comment.date} />
                    {isDeletedComment ? (
                        <DeletedComment>{t('deleted_comment')}</DeletedComment>
                    ) : isExpanded(breakpoint) ? (
                        <Body1>{answerText.text}</Body1>
                    ) : (
                        <Body2>{answerText.text}</Body2>
                    )}

                    {isDeletedComment ? null : canEdit ? (
                        <CommentEditMenu
                            onEdit={toggleEditMode}
                            onDelete={() => onDelete?.(comment)}
                            authorName={comment.author?.username}
                        />
                    ) : null}
                </CommentRow>
            )}
        </CommentContainer>
    );
};
