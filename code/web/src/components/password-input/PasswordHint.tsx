'use client';

import { PasswordHint } from './styles';
import { useTranslations } from 'next-intl';
import { Column, LabelMedium } from '../../styles';
import { PasswordCheck } from '../../utils/regex';

type PasswordHintProps = {
    passwordCheck: PasswordCheck;
    focusEnd: boolean;
    password?: string;
};

const PasswordHints = ({ passwordCheck, focusEnd, password }: PasswordHintProps) => {
    const t = useTranslations('general');

    return (
        <Column px={2} gap='10px'>
            <LabelMedium>{t('new_password_helper_title')}</LabelMedium>

            <PasswordHint
                hasError={!passwordCheck.length}
                isStarted={password ? password?.length > 0 : false}
                isFocusedEnd={focusEnd}
            >
                • {t('new_password_helper_length')}
            </PasswordHint>

            <PasswordHint
                hasError={!passwordCheck.capitalAndLowerCase}
                isStarted={password ? password?.length > 0 : false}
                isFocusedEnd={focusEnd}
            >
                • {t('new_password_helper_upper_case')}
            </PasswordHint>

            <PasswordHint
                hasError={!passwordCheck.number}
                isStarted={password ? password?.length > 0 : false}
                isFocusedEnd={focusEnd}
            >
                • {t('new_password_helper_digit')}
            </PasswordHint>

            <PasswordHint
                hasError={!passwordCheck.sign}
                isStarted={password ? password?.length > 0 : false}
                isFocusedEnd={focusEnd}
            >
                • {t('new_password_helper_sign')}
            </PasswordHint>
        </Column>
    );
};

export { PasswordHints };
