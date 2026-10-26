import { Delete, Edit, Link, LocationOn } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { CalendarIcon } from '@mui/x-date-pickers';
import { useTranslations } from 'next-intl';
import { ROUTES } from '../../../../../constants';
import { IconButton, ProfilePicture } from '../../../../components';
import { useCustomNavigate } from '../../../../hooks/useCustomNavigate';
import { Body1, Body1Bold, Body2Link, Column, H6, LinkOverlay, Row } from '../../../../styles';
import { Meeting } from '../../../../types/BuildingBlock';
import { formatDate, openInNewTab } from '../../../../utils';
import { IconCircle, MeetingCardContainer, MeetingInfo } from './styles';

type Props = {
    meeting: Meeting;
    canEdit: boolean;
    onDelete?: () => void;
    onEdit?: () => void;
};
const MeetingCard = ({ meeting, canEdit, onDelete, onEdit }: Props) => {
    const {
        creator,
        title,
        description,
        date,
        startTime,
        endTime,
        location,
        additionalInformation,
        meetingLink
    } = meeting;
    const t = useTranslations('buildingblocks');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const { buildProfilePath } = useCustomNavigate();

    const renderTimeInfo = () => (
        <MeetingInfo>
            <IconCircle>
                <CalendarIcon />
            </IconCircle>
            <Column>
                {date && <Body1Bold>{formatDate(date)}</Body1Bold>}
                {startTime && endTime && (
                    <Body1>
                        {startTime} - {endTime}
                    </Body1>
                )}
            </Column>
        </MeetingInfo>
    );

    const renderLocationInfo = () =>
        location ? (
            <MeetingInfo>
                <IconCircle>
                    <LocationOn />
                </IconCircle>
                <Column>
                    {location && <Body1Bold>{location}</Body1Bold>}
                    {additionalInformation && <Body1>{additionalInformation.text}</Body1>}
                </Column>
            </MeetingInfo>
        ) : null;

    const renderOnlineInfo = () => (
        <MeetingInfo>
            <IconCircle>
                <Link />
            </IconCircle>
            <Column>
                {meetingLink && (
                    <Body2Link
                        fontWeight={'bold'}
                        href={meetingLink}
                        onClick={() => openInNewTab(meetingLink)}
                    >
                        {t('modal_meeting_link')}
                    </Body2Link>
                )}
            </Column>
        </MeetingInfo>
    );

    return (
        <MeetingCardContainer>
            <Row stretch>
                <Row gap={2} sx={{ cursor: creator ? 'pointer' : 'auto', position: 'relative' }}>
                    <ProfilePicture isAvatar imageUrl={creator?.profilePicture?.url} />
                    <Body1>
                        {creator ? (
                            <LinkOverlay href={buildProfilePath(ROUTES.Profile, creator.id)}>
                                {creator.username}
                            </LinkOverlay>
                        ) : null}
                    </Body1>
                </Row>
                {canEdit && (
                    <Row gap={3}>
                        <IconButton
                            aria-label={t_a11y('edit_meeting')}
                            icon={<Edit />}
                            onClick={onEdit}
                        />
                        <IconButton
                            aria-label={t_a11y('delete_meeting')}
                            icon={<Delete />}
                            onClick={onDelete}
                        />
                    </Row>
                )}
            </Row>
            <Stack>
                {title && <H6 component='h3'>{title?.text}</H6>}
                {description && <Body1>{description?.text}</Body1>}
            </Stack>
            <Row gap={2} flexWrap={'wrap'} stretch>
                {renderTimeInfo()}
                {renderLocationInfo()}
                {meetingLink && renderOnlineInfo()}
            </Row>
        </MeetingCardContainer>
    );
};

export { MeetingCard };
