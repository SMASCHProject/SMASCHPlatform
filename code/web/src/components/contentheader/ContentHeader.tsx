'use client';
import { ArrowBack } from '@mui/icons-material';
import { BoxProps } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Fragment, ReactNode, useEffect } from 'react';
import { useBreakpoint, useToggle } from '../../hooks';
import { Row } from '../../styles';
import { isCompact, isMedium } from '../../types';
import { TextButton } from '../buttons';
import {
    ContentHeaderContainer,
    ContentHeaderTitleBig,
    ContentHeaderTitleMedium,
    ContentHeaderTitleSmall
} from './styles';

interface ContentHeaderProps extends BoxProps {
    title: string;
    hasBackButton?: boolean;
    backButtonLabel?: string;
    goBackWarning?: string;
    additionalElements?: ReactNode[];
    type?: HeaderType;
    isSticky?: boolean;
    onGoBack?: () => void;
}

export enum HeaderType {
    MAIN_PAGE,
    SUB_PAGE
}

/**
 * General purpose Header for content pages
 */
export function ContentHeader({
    title,
    hasBackButton,
    backButtonLabel,
    additionalElements,
    type = HeaderType.MAIN_PAGE,
    isSticky = false,
    goBackWarning,
    onGoBack,
    ...boxProps
}: ContentHeaderProps) {
    const router = useRouter();
    const breakpoint = useBreakpoint();
    const t = useTranslations('general');
    const [isScrolled, setScrolled] = useToggle();

    useEffect(() => {
        const handleScroll = () => {
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (scrollableHeight >= 80 && window.scrollY > 40) {
                setScrolled(true);
            } else if (window.scrollY < 10) {
                setScrolled(false);
            }
        };
        if (isSticky) {
            window.window.addEventListener('scroll', handleScroll, { passive: true });
            return () => {
                window.removeEventListener('scroll', handleScroll);
            };
        }
    }, [isSticky, setScrolled]);

    // The three variants are the same page title at three sizes, so always h1 -- otherwise
    // the heading level would depend on the breakpoint. `component` rather than a fixed
    // withComponent variant, so that the Typography props (sx, noWrap) survive.
    const renderTitle = () => {
        if (isCompact(breakpoint)) {
            return <ContentHeaderTitleSmall component='h1'>{title}</ContentHeaderTitleSmall>;
        } else if (isMedium(breakpoint) || type === HeaderType.SUB_PAGE || isScrolled) {
            return <ContentHeaderTitleMedium component='h1'>{title}</ContentHeaderTitleMedium>;
        } else {
            return <ContentHeaderTitleBig component='h1'>{title}</ContentHeaderTitleBig>;
        }
    };

    const onPressBack = () => {
        const shouldGoBack = goBackWarning !== undefined ? confirm(goBackWarning) : true;

        if (shouldGoBack) {
            onGoBack ? onGoBack() : router.back();
        }
    };

    return (
        <ContentHeaderContainer
            breakpoint={breakpoint}
            headerType={type}
            isScrolled={isScrolled}
            {...boxProps}
        >
            {hasBackButton && (
                <TextButton
                    label={backButtonLabel ?? t('back')}
                    onClick={onPressBack}
                    icon={<ArrowBack />}
                />
            )}
            <Row stretch width='100%' sx={{ flexWrap: 'wrap' }} gap={0.5}>
                {renderTitle()}
                {additionalElements?.map((element, index) => (
                    <Fragment key={index}>{element}</Fragment>
                ))}
            </Row>
        </ContentHeaderContainer>
    );
}
