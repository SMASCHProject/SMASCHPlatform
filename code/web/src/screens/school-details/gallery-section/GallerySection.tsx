import { PhotoCamera } from '@mui/icons-material';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { Slider } from '../../../components';
import { Body2, Body2Bold } from '../../../styles';
import { UploadedMedia, UploadType } from '../../../types';
import { EmptyGallery } from '../styles';

type Props = {
    media: UploadedMedia<UploadType.Image>[];
    showPlaceholder?: boolean;
};

export const GallerySection = ({ media, showPlaceholder }: Props) => {
    const t = useTranslations('schools');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const [imageWidths, setImageWidths] = useState<{ [index: number]: number }>({});

    const totalWidth = Object.values(imageWidths).reduce((a, b) => a + b, 0);

    const onImageLoad =
        (index: number): React.ReactEventHandler<HTMLImageElement> =>
        ({ currentTarget }) => {
            setImageWidths((current) => ({ ...current, [index]: currentTarget.width }));
        };

    const galleryImages = media?.map((media, index) => (
        <Image
            priority
            alt={media.description ?? t_a11y('school_gallery_image')}
            key={media.uniqueMediaId}
            src={media.url}
            height={400}
            width={1000}
            style={{ width: 'auto' }}
            onLoad={onImageLoad(index)}
        />
    ));

    const renderPlaceholder = () => {
        return showPlaceholder ? (
            <EmptyGallery>
                <Stack sx={{ justifyContent: 'center', alignItems: 'center' }}>
                    <PhotoCamera sx={{ height: 120, width: 120 }} />
                    <Body2Bold>{t('empty_gallery_title')}</Body2Bold>
                    <Body2>{t('empty_gallery_text')}</Body2>
                </Stack>
            </EmptyGallery>
        ) : null;
    };

    return media.length == 0 ? (
        renderPlaceholder()
    ) : (
        <Slider
            elements={galleryImages}
            getScrollFactor={(index) => imageWidths[index]}
            totalElementsWidth={totalWidth}
            sliderContentProps={{ height: 400 }}
            sx={{
                width: '100%'
            }}
        />
    );
};
