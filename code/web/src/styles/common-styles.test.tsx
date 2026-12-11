import { ReactElement } from 'react';
import { renderWithProviders, screen } from '../tests';
import { ScreenReaderOnly } from './common-styles';

const renderWithTheme = (ui: ReactElement) => renderWithProviders(ui);

/**
 * ScreenReaderOnly carries the project's first live region (the position announcement of the media
 * gallery). Its entire value depends on the text being invisible while staying in the accessibility
 * tree. Were someone to switch the technique to `display: none` or `visibility: hidden`, the
 * announcement would silently disappear -- nothing breaks visibly, because the text is not meant to
 * be seen anyway.
 */
describe('ScreenReaderOnly', () => {
    it('hides the text visually without removing it from the accessibility tree', () => {
        renderWithTheme(<ScreenReaderOnly>Item 2 of 5</ScreenReaderOnly>);

        const element = screen.getByText('Item 2 of 5');
        const style = getComputedStyle(element);

        expect(style.display).not.toBe('none');
        expect(style.visibility).not.toBe('hidden');
        // Taken out of view rather than removed
        expect(style.position).toBe('absolute');
        expect(style.width).toBe('1px');
        expect(style.overflow).toBe('hidden');
    });

    it('forwards the live region attributes', () => {
        renderWithTheme(
            <ScreenReaderOnly aria-live='polite' aria-atomic='true'>
                Item 2 of 5
            </ScreenReaderOnly>
        );

        const element = screen.getByText('Item 2 of 5');
        expect(element.getAttribute('aria-live')).toBe('polite');
        expect(element.getAttribute('aria-atomic')).toBe('true');
    });
});
