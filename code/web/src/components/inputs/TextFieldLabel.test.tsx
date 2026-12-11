// Regression this locks down: TextFieldLabel is the shared `label` node behind every TextField
// and Select (SMASCHSelect included) -- it is the single place that decides whether the required
// asterisk and the info tooltip show up at all. If either stopped rendering here, it would
// silently disappear from every field in the app at once.
import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { TextFieldLabel } from './TextFieldLabel';

describe('TextFieldLabel', () => {
    it('shows the label text', () => {
        renderWithProviders(<TextFieldLabel label='Schulname' />);

        expect(screen.getByText('Schulname')).not.toBeNull();
    });

    /**
     * This label is shared by every TextField and Select in the app (`required` is forwarded
     * from the underlying MUI control, not set here) -- if the asterisk stopped rendering, no
     * required field would show any visual required-marker at all.
     */
    it('shows an asterisk when required, and none when not', () => {
        const { rerender } = renderWithProviders(<TextFieldLabel label='Schulname' required />);

        expect(screen.getByText('*')).not.toBeNull();

        rerender(<TextFieldLabel label='Schulname' />);

        expect(screen.queryByText('*')).toBeNull();
    });

    /**
     * The asterisk is plain text with no `aria-hidden`/`aria-label`, so it is not itself an
     * accessible required-signal -- a screen-reader user relies on the underlying input's
     * `required`/`aria-required` attribute, which the consuming TextField/Select must set
     * independently. This label alone must never be treated as sufficient to announce
     * required-ness.
     */
    it('renders the asterisk as bare text, not as an accessible attribute', () => {
        renderWithProviders(<TextFieldLabel label='Schulname' required />);

        const asterisk = screen.getByText('*');
        expect(asterisk.getAttribute('aria-hidden')).toBeNull();
        expect(asterisk.getAttribute('role')).toBeNull();
    });

    it('renders no tooltip control when no tooltip is given', () => {
        renderWithProviders(<TextFieldLabel label='Schulname' />);

        expect(screen.queryByRole('button', { name: 'Weitere Informationen' })).toBeNull();
    });

    it('renders a tooltip with the given content when a tooltip is given', async () => {
        const user = userEvent.setup();
        renderWithProviders(<TextFieldLabel label='Schulname' tooltip='Der offizielle Name der Schule' />);

        await user.click(screen.getByRole('button', { name: 'Weitere Informationen' }));

        expect(screen.getByText('Der offizielle Name der Schule')).not.toBeNull();
    });

    // The opened tooltip is covered by `Tooltip.test.tsx`, which owns that component.
    it('has no axe violations', async () => {
        const { container } = renderWithProviders(<TextFieldLabel label='Schulname' required tooltip='Der offizielle Name der Schule' />);
        await expectNoViolations(container);
    });
});
