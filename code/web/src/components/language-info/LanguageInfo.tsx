import LanguageIcon from '@mui/icons-material/Language';
import { BoxProps } from '@mui/material';
import { useLocale, useTheme } from '../../hooks';
import { Body2, Row } from '../../styles';
import { Language } from '../../types/Language';
import { getLocalizedNames } from '../../utils';

interface Props extends BoxProps {
    languages: Language[];
    placeholder?: string;
}

const LanguageInfo = ({ languages, placeholder, ...boxProps }: Props) => {
    const { colors } = useTheme();
    const { locale } = useLocale();

    const localizedNames = getLocalizedNames(languages, locale).map((name) => name.toLowerCase());

    const hasLanguages = localizedNames.length > 0;
    if (!hasLanguages && !placeholder) return null;

    return (
        <Row gap={1} {...boxProps}>
            <LanguageIcon sx={{ color: colors.onSurfaceSecondary }} />
            {hasLanguages ? (
                <Body2>{localizedNames.join(' | ')}</Body2>
            ) : (
                <Body2 color={colors.disabledText}>{placeholder}</Body2>
            )}
        </Row>
    );
};

export { LanguageInfo };
