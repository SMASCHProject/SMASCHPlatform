import { CardProps } from '@mui/material';
import { useTranslations } from 'next-intl';
import { AppLogo, ContactCardEmailItem } from '../../../components';
import { useBreakpoint } from '../../../hooks';
import { Body2, Body2Link, Column, H4, H5, Row, WrapContainer } from '../../../styles';
import { Contact } from '../../../types';
import { AvatarContainer, ServiceScreenTileContainer } from './styles';

interface Props extends CardProps {
    contact: Contact;
    hasSharpCorners: boolean;
}

const ServiceScreenContactTile = ({ contact, hasSharpCorners, ...cardProps }: Props) => {
    const breakpoint = useBreakpoint();
    const t = useTranslations('navigation_footer');
    return (
        <ServiceScreenTileContainer
            breakpoint={breakpoint}
            sharpCorners={hasSharpCorners}
            {...cardProps}
        >
            <WrapContainer gap={2} mb={2}>
                <H4 component='h2' noWrap>
                    {t('contact_title')}
                </H4>
                <H5 noWrap>{t('contact_subtitle')}</H5>
            </WrapContainer>
            <Row gap={4}>
                <AvatarContainer>
                    <AppLogo />
                </AvatarContainer>
                <Column gap={1}>
                    <H5 component='h3'>{`${contact.firstname} ${contact.lastname}`}</H5>
                    <Body2>{`${contact.city} | ${contact.country}`}</Body2>
                    <Body2Link>{contact.website}</Body2Link>
                    <ContactCardEmailItem email={contact.email} />
                </Column>
            </Row>
        </ServiceScreenTileContainer>
    );
};

export { ServiceScreenContactTile };
