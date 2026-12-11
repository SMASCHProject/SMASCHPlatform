import { BoxProps, Skeleton, Stack } from '@mui/material';
import { useComponentSize, useTheme } from '../../hooks';
import { Column, Row } from '../../styles';
import { assertUnreachable } from '../../utils';
import { SMASCHChip } from '../buttons';
import { primaryFont } from '../../styles/fonts';
import { TagContainerPlusTag } from './plus-tag/TagContainerPlusTag';
import { StyledBadge } from './styles';

export enum ChipStyle {
    Tertiary = 'tertiary',
    SurfaceWithBorder = 'surface_with_border',
    Primary = 'primary'
}

export type Tag = {
    title: string;
    onClick?: (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => void;
    styleVariant?: ChipStyle;
    onDelete?: () => void;
    multiCount?: number;
    icon?: React.ReactElement | undefined;
};

export interface ChipContainerProps extends BoxProps {
    tags: Tag[];
    rows?: number;
    plusTagStyleVariant?: ChipStyle;
}

export type TagWithId = Tag & {
    id: string;
    isLastTag: boolean;
};

interface TagsRow {
    id: string;
    tags: TagWithId[];
    remainingTags: TagWithId[];
    hasPlusContainer: boolean;
}

const TagContainer = ({
    tags,
    rows,
    plusTagStyleVariant,
    ...boxProps
}: ChipContainerProps) => {
    const { colors } = useTheme();
    const [containerSize, setContainerRef] = useComponentSize();
    const tagsWithId: TagWithId[] = tags.map((tag, index) => ({
        ...tag,
        id: tag.title + index.toString(),
        isLastTag: tags.length === index + 1
    }));

    const containerWidth = containerSize.width;
    const chipPadding = 32; // Padding inside the chip (32px)
    const chipMargin = 8; // Margin to the right (8px)
    const iconWidth = 15;

    function getVisibleTags(tagsArray: TagWithId[], calculateAdditionalTag: boolean) {
        let remainingWidth = containerWidth;
        const newVisibleTags: TagWithId[] = [];
        const newHiddenTags: TagWithId[] = [];

        tagsArray.map((tag, index) => {
            const hasIcon = !!tag.icon;
            const wordWidth = getTextWidth(tag.title);
            const remainingTags = tagsArray.length - (index + 1);
            const maxPlusTagCount = remainingTags + newHiddenTags.length;
            const plusTagWidth =
                maxPlusTagCount === 0
                    ? 0
                    : getTextWidth(`+ ${maxPlusTagCount.toString()}`) + chipPadding + chipMargin; // Width of the word + padding inside of the chip + margin outside of the chip
            const chipWidth = wordWidth + chipPadding + (hasIcon ? iconWidth : 0) + chipMargin;
            if (maxPlusTagCount >= 1 && calculateAdditionalTag) remainingWidth -= plusTagWidth;

            if (chipWidth <= remainingWidth) {
                newVisibleTags.push(tag);
                remainingWidth -= chipWidth;
            } else newHiddenTags.push(tag);

            if (maxPlusTagCount >= 1 && calculateAdditionalTag) remainingWidth += plusTagWidth;
        });

        return { newVisibleTags, newHiddenTags };
    }

    const getTextWidth = (text: string): number => {
        if (!document) return 0;
        const myCanvas = document.createElement('canvas');
        const ctx = myCanvas.getContext('2d');

        if (ctx) {
            // Canvas cannot resolve CSS custom properties, and theme.fonts.montserrat is
            // `var(--primary-font), …` — so measure against the concrete family next/font
            // generates. Its metric-matched fallback keeps widths right before the webfont loads.
            ctx.font = `500 13px ${primaryFont.style.fontFamily}`;
            return ctx.measureText(text).width;
        }
        return 0;
    };

    const getChipStyles = (chipStyle: ChipStyle | undefined) => {
        if (!chipStyle) return {};
        switch (chipStyle) {
            case ChipStyle.Primary:
                return {
                    backgroundColor: colors.primary,
                    color: colors.onSecondaryContainer
                };
            case ChipStyle.SurfaceWithBorder:
                return {
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.outline}`,
                    color: colors.onSurface
                };
            case ChipStyle.Tertiary:
                return {
                    backgroundColor: colors.tertiaryContainer
                };
            default:
                assertUnreachable(chipStyle);
        }
    };

    const renderRows = (rowCount?: number) => {
        let tags = tagsWithId;
        const rows: TagsRow[] = [];
        let index = 0;
        const hasRowLimit = rowCount !== undefined;

        // recursion with getVisibleTags until no hidden tags are returned
        // index check prevents infinite loop due to weird behaviour during dynamic loading
        while ((hasRowLimit ? rows.length < rowCount : true) && tags.length > 0 && index < 10) {
            const isLastRow = hasRowLimit && rows.length === rowCount - 1;
            const { newVisibleTags, newHiddenTags } = getVisibleTags(tags, isLastRow);
            index++;
            const hasPlusContainer = isLastRow && newHiddenTags.length > 0;

            if (newVisibleTags.length > 0) {
                rows.push({
                    id: `row_${tags[0].id}`,
                    tags: newVisibleTags,
                    hasPlusContainer,
                    remainingTags: newHiddenTags
                });
            }
            tags = newHiddenTags;
        }

        // render all rows below each other
        return rows.map((row, index) => (
            <Column key={index}>
                <Row flex={1} gap={1}>
                    {row.tags.map(({ id, title, multiCount, onClick, styleVariant, icon }) => {
                        return (
                            <StyledBadge
                                badgeContent={multiCount?.toString()}
                                invisible={!multiCount}
                                key={id}
                                onClick={onClick}
                                style={{ cursor: onClick ? 'pointer' : 'auto' }}
                            >
                                <SMASCHChip
                                    label={title}
                                    onClick={onClick}
                                    sx={getChipStyles(styleVariant)}
                                    icon={icon}
                                />
                            </StyledBadge>
                        );
                    })}
                    {row.hasPlusContainer && (
                        <TagContainerPlusTag
                            missingTags={row.remainingTags}
                            chipStyle={getChipStyles(plusTagStyleVariant)}
                        />
                    )}
                </Row>
            </Column>
        ));
    };

    return (
        <Column ref={setContainerRef} gap={1} {...boxProps}>
            {renderRows(rows)}
        </Column>
    );
};

const LoadingTagContainer = () => (
    <Stack mt={1} gap={1}>
        {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} variant='rounded' width={100} height={'10%'} animation='wave' />
        ))}
    </Stack>
);

export { LoadingTagContainer, TagContainer };
