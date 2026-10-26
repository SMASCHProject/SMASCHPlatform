'use client';

import { Column, Row } from '../../../styles';
import { ProfilePicture } from '../../profile-picture/ProfilePicture';
import { Author } from '../../../types/User';
import { AuthorName, AuthorNameSmall, CreationDate, CreationDateSmall } from './styles';
import { formatDate } from '../../../utils';
import { useBreakpoint, useTheme } from '../../../hooks';
import { isExpanded } from '../../../types';

interface Props {
    author?: Author;
    date: Date;
}

export const CommentInfo = ({ author, date }: Props) => {
    const breakpoint = useBreakpoint();
    const { colors } = useTheme();

    if (!author) return null;

    return (
        <Row gap={2} width={144}>
            <ProfilePicture
                size={isExpanded(breakpoint) ? 40 : 32}
                backgroundColor={colors.secondaryLight}
                imageUrl={author.profilePicture?.url}
            />
            {isExpanded(breakpoint) ? (
                <Column width={104}>
                    <AuthorName>{author?.username}</AuthorName>
                    <CreationDate>{formatDate(date)}</CreationDate>
                </Column>
            ) : (
                <Column width={112}>
                    <AuthorNameSmall>{author?.username}</AuthorNameSmall>
                    <CreationDateSmall>{formatDate(date)}</CreationDateSmall>
                </Column>
            )}
        </Row>
    );
};
