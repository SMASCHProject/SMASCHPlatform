import localFont from 'next/font/local';

/*
 * Montserrat by The Montserrat Project Authors (https://github.com/JulietaUla/Montserrat),
 * licensed under the SIL Open Font License 1.1 (see ./montserrat/OFL.txt).
 * Self-hosted via next/font/local (not next/font/google) so the production build has no
 * network dependency on Google Fonts. Provenance and regeneration: ./montserrat/README.md.
 */
const primaryFont = localFont({
    src: [
        {
            path: './montserrat/Montserrat-variable-latin.woff2',
            style: 'normal',
            weight: '100 900'
        },
        {
            path: './montserrat/Montserrat-variable-latin-italic.woff2',
            style: 'italic',
            weight: '100 900'
        }
    ],
    display: 'swap',
    variable: '--primary-font' // variable is used in themes on client side
});

export { primaryFont };
