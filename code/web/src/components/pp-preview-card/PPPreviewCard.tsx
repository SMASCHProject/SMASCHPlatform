'use client';

import { CardMedia, CardProps, Stack } from '@mui/material';
import { ROUTES } from '../../../constants';
import { H6, LinkOverlay } from '../../styles';
import { PPTemplateDefault } from '../svgs/PPTemplateDefault';
import { TemplateCardContainer } from './styles';

interface Props extends CardProps {
    identifier: string;
    name: string;
    /** See ProtopracticeCard: the level depends on the location, not on the card. */
    headingLevel: 2 | 3 | 4;
}

export const PPPreviewCard = ({ identifier, name, headingLevel, ...cardProps }: Props) => {
    return (
        <TemplateCardContainer component='article' {...cardProps}>
            <CardMedia>
                <PPTemplateDefault />
            </CardMedia>
            <Stack p={2} gap={2} flex={1}>
                <H6 component={`h${headingLevel}`}>
                    <LinkOverlay href={ROUTES.Previews + '/' + identifier}>{name}</LinkOverlay>
                </H6>
            </Stack>
        </TemplateCardContainer>
    );
};
