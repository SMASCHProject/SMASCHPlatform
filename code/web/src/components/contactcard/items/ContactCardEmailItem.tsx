import MailIcon from '@mui/icons-material/Mail';
import React from 'react';
import { ContactCardItemContainer, ContactCardText } from './styles';

type Props = {
    email: string;
};

export const ContactCardEmailItem = ({ email }: Props) => {
    return (
        <ContactCardItemContainer>
            <MailIcon />
            <ContactCardText>{email}</ContactCardText>
        </ContactCardItemContainer>
    );
};
