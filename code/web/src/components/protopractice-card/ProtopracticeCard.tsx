'use client';

import { CardMedia, CardProps, Stack } from '@mui/material';
import { ROUTES } from '../../../constants';
import { Body2, H6, LinkOverlay } from '../../styles';
import { Protopractice } from '../../types/Protopractice';
import { School } from '../../types/School';
import { PPTemplateDefault } from '../svgs/PPTemplateDefault';
import { ProtopracticeCardContainer } from './styles';

interface Props extends CardProps {
    protopractice: Protopractice;
    /**
     * Heading level of the card title. Mandatory, because the same card sits on a different level
     * depending on where it is used: on an overview page below an h2 section (so h3), on a detail
     * page below an h3 section (so h4). A default would be silently wrong at half of the call
     * sites.
     */
    headingLevel: 2 | 3 | 4;
}

export const ProtopracticeCard = ({ protopractice, headingLevel, ...cardProps }: Props) => {
    const { documentId, title, schools } = protopractice;

    const school1 = schools.length > 0 ? schools[0] : undefined;
    const school2 = schools.length > 1 ? schools[1] : undefined;

    const renderSchoolInfo = (school?: School) =>
        school ? (
            <Body2 key={school.documentId}>
                {school.city} | {school.country}
            </Body2>
        ) : null;

    // The link sits inside the heading and covers the whole card via LinkOverlay: one tab
    // stop whose accessible name is the title. The container used to carry an onClick, which made
    // it neither focusable nor operable by keyboard.
    return (
        <ProtopracticeCardContainer component='article' {...cardProps}>
            <CardMedia>
                <PPTemplateDefault />
            </CardMedia>
            <Stack p={2} flex={1}>
                <H6 component={`h${headingLevel}`} overflow={'ellipsis'}>
                    <LinkOverlay href={ROUTES.Protopractices + '/' + documentId}>
                        {title}
                    </LinkOverlay>
                </H6>
                {renderSchoolInfo(school1)}
                {renderSchoolInfo(school2)}
            </Stack>
        </ProtopracticeCardContainer>
    );
};
