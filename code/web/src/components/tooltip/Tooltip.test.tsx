// Regression this locks down: the trigger's onClick must call e.stopPropagation() before
// toggling, because ToolTip is commonly nested inside a clickable ancestor (e.g. a card wrapped
// in LinkOverlay, see src/styles/common-styles.ts). Without stopPropagation, opening the tooltip
// would also fire the ancestor's click handler (e.g. navigate away via the card link) -- a bug
// that would be invisible in isolation and only show up combined with a clickable parent.
import { renderWithProviders, screen, userEvent, fireEvent, expectNoViolations } from '../../tests';
import { ToolTip } from './Tooltip';

const content = 'Das ist ein Hinweistext für den Nutzer.';
const triggerName = 'Weitere Informationen';

const renderTooltip = () => renderWithProviders(<ToolTip content={content} />);

describe('ToolTip', () => {
    it('has no axe violations while closed', async () => {
        const { container } = renderTooltip();
        await expectNoViolations(container);
    });

    it('starts closed: no content shown, aria-expanded false', () => {
        renderTooltip();
        const button = screen.getByRole('button', { name: triggerName });

        expect(button).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByText(content)).not.toBeInTheDocument();
        expect(screen.queryByTestId('tooltip-content')).not.toBeInTheDocument();
    });

    it('opens on click, revealing the content and flipping aria-expanded', async () => {
        renderTooltip();
        const button = screen.getByRole('button', { name: triggerName });

        await userEvent.click(button);

        expect(button).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText(content)).toBeInTheDocument();
    });

    it('closes again on a second click of the same trigger', async () => {
        renderTooltip();
        const button = screen.getByRole('button', { name: triggerName });

        await userEvent.click(button);
        expect(screen.getByText(content)).toBeInTheDocument();

        await userEvent.click(button);

        expect(button).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByText(content)).not.toBeInTheDocument();
    });

    /**
     * anchorEl wiring: the Popover is only positioned correctly when `anchorEl` is a live element
     * at the moment it opens. The handler derives it from `e.currentTarget`, which React guarantees
     * is the button the listener is bound to (never the clicked SVG icon inside it) -- so a click
     * anywhere on the trigger, including its icon, must still open a correctly anchored popover with
     * no MUI "anchorEl prop provided to the component is invalid" warning.
     *
     * Clicks the icon SVG nested inside the button (not the button itself) so `e.target` and
     * `e.currentTarget` actually differ. Note the console-error check alone does NOT catch a
     * regression to `e.target` here: MUI's Popover gates that particular warning behind
     * `process.env.NODE_ENV !== 'test'` (see `@mui/material/Popover/Popover.js`), and jsdom never
     * lays elements out, so `getBoundingClientRect()` is `{0,0,0,0}` for both the button and the
     * icon by default -- the resulting position is identical either way. To make this an actual
     * regression test, the button and the icon are stubbed with distinct, non-zero rects, and the
     * popover's rendered position is asserted against the button's rect. A revert to `e.target`
     * anchors the popover to the icon's rect instead and this assertion catches that.
     */
    it('anchors the popover to the trigger button, not the icon inside it', () => {
        const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
        const { container } = renderTooltip();
        const button = screen.getByRole('button', { name: triggerName });
        const icon = container.querySelector('button svg');
        if (!icon) throw new Error('expected the trigger button to render a nested icon svg');

        const rect = (overrides: Partial<DOMRect>): DOMRect =>
            ({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}), ...overrides }) as DOMRect;
        jest
            .spyOn(button, 'getBoundingClientRect')
            .mockReturnValue(rect({ top: 200, left: 200, right: 240, bottom: 240, width: 40, height: 40 }));
        jest
            .spyOn(icon, 'getBoundingClientRect')
            .mockReturnValue(rect({ top: 600, left: 600, right: 620, bottom: 620, width: 20, height: 20 }));

        fireEvent.click(icon);

        expect(screen.getByTestId('tooltip-content')).toBeInTheDocument();
        expect(consoleError).not.toHaveBeenCalled();

        const paper = document.querySelector('.MuiPopover-paper') as HTMLElement;
        expect(paper.style.top).toBe('200px');
        expect(paper.style.left).toBe('200px');

        consoleError.mockRestore();
    });

    it('stops the click from bubbling to a parent click handler', async () => {
        const onParentClick = jest.fn();
        renderWithProviders(
            // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
            <div onClick={onParentClick}>
                <ToolTip content={content} />
            </div>
        );

        await userEvent.click(screen.getByRole('button', { name: triggerName }));

        expect(screen.getByText(content)).toBeInTheDocument();
        expect(onParentClick).not.toHaveBeenCalled();
    });

    /**
     * Regression lock: `RichTooltip` shows plain descriptive text (`Body2`), so it must not carry
     * `role='menu'`. It used to style MUI `Menu` (whose root is always `role='menu'`, requiring
     * menuitem children) and axe flagged every open tooltip as `aria-required-children` (serious).
     * It now styles `Popover`, which positions the content without the menu role.
     */
    it('has no axe violations while open, scoped to the portalled tooltip content', async () => {
        renderTooltip();

        await userEvent.click(screen.getByRole('button', { name: triggerName }));

        const tooltipContent = screen.getByTestId('tooltip-content');
        // Direct assertion alongside axe: axe alone would stay green even if role='menu' were
        // reintroduced by styling MUI Menu again (a plain, non-interactive tooltip does not
        // require the aria-required-children role='menu' imposes).
        expect(tooltipContent).not.toHaveAttribute('role', 'menu');
        await expectNoViolations(tooltipContent);
    });
});
