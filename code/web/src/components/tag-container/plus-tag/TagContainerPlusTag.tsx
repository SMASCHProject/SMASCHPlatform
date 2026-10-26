import { SxProps, Theme, Tooltip } from '@mui/material';
import React from 'react';
import { Column, Row } from '../../../styles';
import { TagWithId } from '../TagContainer';
import { SMASCHChip } from '../../buttons';
import { useTheme } from '../../../hooks';

type Props = {
    missingTags: TagWithId[];
    chipStyle?: SxProps<Theme>;
};

export const TagContainerPlusTag = ({ missingTags, chipStyle }: Props) => {
    const { colors } = useTheme();

    return (
        <Tooltip
            title={
                <Column>
                    {missingTags.map((tag) => (
                        <Row key={tag.id}>{tag.title}</Row>
                    ))}
                </Column>
            }
            leaveDelay={200}
            componentsProps={{
                tooltip: {
                    sx: {
                        bgcolor: colors.surfaceContainer,
                        color: colors.text,
                        boxShadow: 1
                    }
                }
            }}
        >
            {/* Tooltip sends a ref to its direct child component, so a div is used to wrap SMASCHChip*/}
            <div>
                <SMASCHChip label={`+ ${missingTags.length.toString()}`} sx={chipStyle} />
            </div>
        </Tooltip>
    );
};
