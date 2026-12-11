'use client';

import { Delete, Edit } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { useTheme } from '../../../hooks';
import { IconMenu } from '../../icon-menu/IconMenu';

interface Props {
    onEdit: () => void;
    onDelete: () => void;
    /** Author of the comment -- names the menu, which would otherwise be alike in every row. */
    authorName?: string;
}

export const CommentEditMenu = ({ onEdit, onDelete, authorName }: Props) => {
    const t = useTranslations('pp');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const { colors } = useTheme();

    return (
        <IconMenu
            ariaLabel={t_a11y('comment_options', { name: authorName ?? '' })}
            items={[
                { icon: <Edit />, text: t('edit_answer'), onClick: onEdit },
                {
                    icon: <Delete />,
                    text: t('delete_answer'),
                    onClick: onDelete,
                    color: colors.error
                }
            ]}
            sx={{ display: 'flex', justifyContent: 'flex-end' }}
        />
    );
};
