'use client';
import { Column, Body1 } from '../../styles';
import { BoxProps } from '@mui/material';
import { KeyboardsIcon } from '../svgs';
import { useTranslations } from 'next-intl';

interface Props extends BoxProps {
    title?: string;
    text?: string;
}

const NoEntries = ({ title, text, ...boxProps }: Props) => {
    const t = useTranslations('general');
    return (
        <Column gap={1} alignItems={'center'} {...boxProps}>
            <KeyboardsIcon width={130} height={80} />
            <Body1>{t('no_content')}</Body1>
        </Column>
    );
};
export { NoEntries };
