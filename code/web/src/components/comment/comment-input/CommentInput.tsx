'use client';
import { Send } from '@mui/icons-material';
import { BoxProps } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Row } from '../../../styles';
import { Author, User } from '../../../types/User';
import { IconButton } from '../../buttons';
import { SMASCHTextField } from '../../inputs';

interface Props extends BoxProps {
    author: User | Author;
    initialValue?: string;
    onSubmitComment: (comment: string) => void;
}

export const CommentInput = ({
    author,
    initialValue = '',
    onSubmitComment,
    ...boxProps
}: Props) => {
    const t = useTranslations('general');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const [comment, setComment] = useState(initialValue);

    const onSubmit = () => {
        onSubmitComment(comment);
        setComment('');
    };

    return (
        <Row stretch gap={2} {...boxProps}>
            <SMASCHTextField
                sx={{ flex: 1 }}
                name='comment'
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('comment')}
            />
            <IconButton
                aria-label={t_a11y('send_comment')}
                icon={<Send />}
                disabled={comment.length === 0}
                onClick={onSubmit}
            />
        </Row>
    );
};
