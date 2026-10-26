import { fireEvent, renderWithProviders, screen, expectNoViolations } from '../../tests';
import { ProfilePicture } from './ProfilePicture';

// Avatar / school / placeholder / initials image (14 usages). Two contracts matter: the image is
// decorative by default (empty alt, because the name sits beside it) and gains a name only when
// altText is set, and a broken image URL falls back to the placeholder via onError instead of
// showing a broken-image icon.

describe('ProfilePicture', () => {
    it('has no axe violations', async () => {
        const { container } = renderWithProviders(
            <ProfilePicture imageUrl='http://cms/p.png' altText='Foto von Anna' />
        );
        await expectNoViolations(container);
    });

    it('renders a decorative image (empty alt) by default', () => {
        const { container } = renderWithProviders(<ProfilePicture imageUrl='http://cms/p.png' />);
        const img = container.querySelector('img');
        expect(img).not.toBeNull();
        expect(img).toHaveAttribute('alt', '');
    });

    it('names the image when altText is given', () => {
        renderWithProviders(<ProfilePicture imageUrl='http://cms/p.png' altText='Foto von Anna' />);
        expect(screen.getByRole('img', { name: 'Foto von Anna' })).toBeInTheDocument();
    });

    it('falls back to the placeholder when the image fails to load', () => {
        const { container } = renderWithProviders(
            <ProfilePicture imageUrl='http://cms/broken.png' />
        );
        fireEvent.error(container.querySelector('img')!);
        expect(container.querySelector('img')).toBeNull();
        expect(screen.getByTestId('PersonOutlinedIcon')).toBeInTheDocument();
    });

    it('renders initials in the avatar variant', () => {
        renderWithProviders(<ProfilePicture isAvatar initials='AK' />);
        expect(screen.getByText('AK')).toBeInTheDocument();
    });

    it('renders the school icon for a school placeholder', () => {
        renderWithProviders(<ProfilePicture isSchool />);
        expect(screen.getByTestId('HomeWorkIcon')).toBeInTheDocument();
    });
});
