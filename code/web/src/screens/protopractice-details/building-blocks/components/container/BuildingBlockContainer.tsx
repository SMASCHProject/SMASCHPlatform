import { useBreakpoint } from '../../../../../hooks';
import { isExpanded } from '../../../../../types';
import { SharedContainer, SplitContainerLeft, SplitContainerRight, SplitView } from '../../styles';

import type { JSX } from 'react';

interface Props {
    firstContainer: JSX.Element;
    secondContainer: JSX.Element | null;
    isTogether?: boolean;
}

export const BuildingBlockContainer = ({ isTogether, firstContainer, secondContainer }: Props) => {
    const breakpoint = useBreakpoint();
    return isTogether || secondContainer === null ? (
        <SharedContainer>{firstContainer}</SharedContainer>
    ) : (
        <SplitView isExpanded={isExpanded(breakpoint)}>
            {firstContainer && <SplitContainerLeft>{firstContainer}</SplitContainerLeft>}
            {secondContainer && <SplitContainerRight>{secondContainer}</SplitContainerRight>}
        </SplitView>
    );
};
