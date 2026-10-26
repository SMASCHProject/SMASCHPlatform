import { LabelMedium, Row } from '../../styles';
import { useTranslations } from 'next-intl';

const MandatoryInputHint = () => {
    const t = useTranslations('general');

    return (
        <Row style={{ justifyContent: 'flex-end' }}>
            <LabelMedium>{t('mandatory_input')}</LabelMedium>
        </Row>
    );
};

export { MandatoryInputHint };
