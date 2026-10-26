import styled from '@emotion/styled';
import { Body2, Row } from '../../../styles';
import { shouldForwardProps } from '../../../utils';

const ContactCardItemContainer = styled(Row)`
    gap: ${({ theme }) => theme.spacing(1)};

    > svg {
        height: 24px;
        width: 24px;
        color: ${({ theme }) => theme.colors.onSurfaceSecondary};
    }
`;

const ContactCardText = styled(Body2, shouldForwardProps)`
    white-space: normal;
    word-break: break-word;
`;

export { ContactCardItemContainer, ContactCardText };
