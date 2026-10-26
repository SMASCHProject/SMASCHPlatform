import styled from '@emotion/styled';
import { Input, Stack } from '@mui/material';
import { Row } from '../../../../styles';

const AnnounceMeetingContainer = styled(Stack)`
    background-color: ${({ theme }) => theme.colors.surface};
    border-radius: 4px;
    width: 100%;
    gap: ${({ theme }) => theme.spacing(1)};
    padding: ${({ theme }) => theme.spacing(2)};
    padding-top: ${({ theme }) => theme.spacing(1)};
    align-items: center;
`;

const MeetingCardContainer = styled(Stack)`
    background-color: ${({ theme }) => theme.colors.surface};
    width: 100%;
    padding: ${({ theme }) => theme.spacing(2)};
    padding-top: ${({ theme }) => theme.spacing(1)};
    gap: ${({ theme }) => theme.spacing(2)};
`;

const IconCircle = styled(Stack)`
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    border-radius: 50%;
    background-color: ${({ theme }) => theme.colors.secondary};
    justify-content: center;
    align-items: center;

    > svg {
        color: ${({ theme }) => theme.colors.surface};
    }
`;

const MeetingInfo = styled(Row)`
    flex: 1;
    gap: ${({ theme }) => theme.spacing(2)};
`;

export { AnnounceMeetingContainer, MeetingCardContainer, IconCircle, MeetingInfo };
