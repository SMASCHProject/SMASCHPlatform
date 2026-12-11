'use client';
import RoomOutlinedIcon from '@mui/icons-material/RoomOutlined';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ROUTES } from '../../../constants';
import { FilledButton } from '../../components';
import { HeadlineMedium } from '../../styles';
import { ErrorContainer, ErrorText } from './styles';

export enum ErrorType {
    NotFound = 'NotFound',
    LoggedOut = 'LoggedOut',
    Unauthorized = 'Unauthorized'
}

type Props = {
    type: ErrorType;
};

const ErrorScreen = ({ type }: Props) => {
    const router = useRouter();
    const t_error = useTranslations('error');

    const getTitle = () => {
        switch (type) {
            case ErrorType.NotFound:
                return t_error('title_page_not_found');
            case ErrorType.Unauthorized:
                return t_error('text_unauthorized');
            default:
            case ErrorType.LoggedOut:
                return t_error('title');
        }
    };
    const getErrorText = () => {
        switch (type) {
            case ErrorType.NotFound:
                return t_error('text_page_not_found');
            case ErrorType.LoggedOut:
                return t_error('text_logged_out');
            case ErrorType.Unauthorized:
                return null;
        }
    };

    const getRouteLabel = () => {
        switch (type) {
            case ErrorType.NotFound:
            case ErrorType.Unauthorized:
                return t_error('to_dashboard');
            case ErrorType.LoggedOut:
                return t_error('to_login');
        }
    };

    const getImage = () => {
        switch (type) {
            case ErrorType.NotFound:
                return null;
            case ErrorType.LoggedOut:
                return null;
            case ErrorType.Unauthorized:
                return null;
        }
    };

    const leave = () => {
        switch (type) {
            case ErrorType.NotFound:
            case ErrorType.Unauthorized:
                return router.push(ROUTES.Dashboard);
            case ErrorType.LoggedOut:
                return router.push(ROUTES.Login);
        }
    };

    return (
        <ErrorContainer>
            <HeadlineMedium component='h1'>{getTitle()}</HeadlineMedium>
            {getImage()}
            <ErrorText>{getErrorText()}</ErrorText>
            <FilledButton icon={<RoomOutlinedIcon />} label={getRouteLabel()} onClick={leave} />
        </ErrorContainer>
    );
};

export { ErrorScreen };
