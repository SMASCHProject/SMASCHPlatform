'use client';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { FilledButton } from '..';
import { ROUTES } from '../../../constants';
import { usePath } from '../../hooks';
import { getLogger } from '../../logger/logger';
import { Body1, HeadlineLarge } from '../../styles';
import { ErrorBox, ErrorImage } from './styles';

export interface ErrorProps {
    error: Error;
    reset: () => void;
}

export const Error = ({ error, reset }: ErrorProps) => {
    const path: ROUTES[number] = usePath();
    const logger = getLogger(path);
    const t_error = useTranslations('error');

    useEffect(() => {
        logger.error({ err: error }, 'Error boundary caught an error');
    }, [error, logger]);

    return (
        <ErrorBox>
            <ErrorImage width='100%' height='100%' />
            <HeadlineLarge component='h1' mb={1}>
                {t_error('title')}
            </HeadlineLarge>
            <Body1 mb={5}>{t_error('pls_try_again')}</Body1>
            <FilledButton icon={<RefreshIcon />} label={t_error('reload_page')} onClick={reset}>
                {t_error('reload_page')}
            </FilledButton>
        </ErrorBox>
    );
};
