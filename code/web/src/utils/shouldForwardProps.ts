import isPropValid from '@emotion/is-prop-valid';
import { TextFieldProps } from '@mui/material';
import type { ElementType } from 'react';

/**
 * Emotion's `styled()` loses MUI's OverridableComponent signature, which drops `component` from
 * the prop type -- even though the prop is forwarded below and evaluated by MUI.
 *
 * Without this addition, `component` on a styled MUI component only type-checks when a props
 * spread happens to sit next to it (that spread suppresses the excess property check). Remove the
 * spread and you suddenly get an error in a place you never touched. Components that are meant to
 * decide their element therefore declare the prop explicitly.
 */
export type WithComponent = { component?: ElementType };

/**
 * A list of valid MUI props that should be forwarded to the MUI components.
 * Feel free to add more.
 */
function isMUIStyleProp(prop: string): boolean {
    const validPaddingProps = ['p', 'px', 'py', 'pt', 'pb', 'pl', 'pr'];
    const validMarginProps = ['m', 'mx', 'my', 'mt', 'mb', 'ml', 'mr'];
    // `component` is not a valid HTML attribute, so isPropValid filters it out. Without this
    // entry every MUI component styled with shouldForwardProps swallows the prop silently --
    // for example `component='footer'`, which then produces no landmark.
    const otherValidProps = ['gap', 'sx', 'bgcolor', 'component'];

    const validMUIProps = [...validPaddingProps, ...validMarginProps, ...otherValidProps];
    return validMUIProps.includes(prop);
}

function isTextFieldProp(prop: string): prop is keyof TextFieldProps {
    const textfieldProps = ['onChange', 'variant', 'InputProps'];
    return textfieldProps.includes(prop);
}

function isAccordionProp(prop: string): boolean {
    const accordionProps = ['expandIcon'];
    return accordionProps.includes(prop);
}

function isSelectProp(prop: string): boolean {
    // `SelectDisplayProps` is the only way to reach the element MUI gives `role='combobox'` to.
    // Without this entry it is swallowed like any other non-HTML prop, and an accessible name for
    // a Select cannot be set at all -- see the comment in Dropdown.
    const selectProps = ['renderValue', 'icon', 'labelId', 'displayEmpty', 'SelectDisplayProps'];
    return selectProps.includes(prop);
}

function isStepperProp(prop: string): boolean {
    const stepperProps = ['activeStep'];
    return stepperProps.includes(prop);
}

export const shouldForwardProps = {
    shouldForwardProp: (prop: string) =>
        isAccordionProp(prop) ||
        isPropValid(prop) ||
        isTextFieldProp(prop) ||
        isMUIStyleProp(prop) ||
        isSelectProp(prop) ||
        isStepperProp(prop)
};
