import { BoxProps } from '@mui/material';
import { useEffect, useMemo, useState, type JSX } from 'react';
import { useComponentSize } from '../../hooks';
import { Column } from '../../styles';
import SliderDots from './SliderDots';
import { SlidableContent, SliderContainer } from './styles';

interface Props extends BoxProps {
    elements: JSX.Element[];
    sliderContentProps?: BoxProps;
    totalElementsWidth?: number;
    getScrollFactor: (index: number) => number;
}

const SLIDER_GAP = 24;

const Slider = ({
    elements,
    sliderContentProps,
    getScrollFactor,
    totalElementsWidth,
    ...boxProps
}: Props) => {
    const [activeElement, setActiveElement] = useState(0);

    const sliderElementState = useState<HTMLDivElement | null>(null);
    const [sliderElement, setSliderElement] = sliderElementState;
    const [containerSize] = useComponentSize(sliderElementState);

    const scrollFactor = getScrollFactor(activeElement) + SLIDER_GAP;

    useEffect(() => {
        // Only activate the scroll event on touch devices
        if (!sliderElement || navigator.maxTouchPoints === 0) return;

        const onScroll = () => {
            const belongingStep = Math.round(sliderElement.scrollLeft / scrollFactor);
            if (belongingStep !== activeElement) setActiveElement(belongingStep);
        };

        sliderElement.addEventListener('scroll', onScroll);
        return () => sliderElement.removeEventListener('scroll', onScroll);
    }, [sliderElement, scrollFactor, activeElement]);

    const showDots = useMemo(() => {
        if (!totalElementsWidth) return true;
        if (!containerSize.width) return false;
        const contentWidth = totalElementsWidth + SLIDER_GAP * (elements.length - 1);
        // hide dots if scrolling is not necessary
        return contentWidth > containerSize.width;
    }, [elements.length, totalElementsWidth, containerSize.width]);

    const scrollBy = (offset: number) => {
        sliderElement?.scrollTo({
            left: sliderElement.scrollLeft + offset,
            behavior: 'smooth'
        });
    };

    const handleNext = () => {
        scrollBy(scrollFactor);
        setActiveElement((prev) => prev + 1);
    };

    const handleBack = () => {
        scrollBy(-scrollFactor);
        setActiveElement((prev) => prev - 1);
    };

    if (elements.length === 0) return null;

    return (
        <Column>
            <SliderContainer ref={setSliderElement} overflow='scroll' {...boxProps}>
                <SlidableContent {...sliderContentProps}>{elements}</SlidableContent>
            </SliderContainer>
            {showDots && (
                <SliderDots
                    stepCount={elements.length}
                    activeStep={activeElement}
                    handleNext={handleNext}
                    handleBack={handleBack}
                />
            )}
        </Column>
    );
};

export { Slider };
