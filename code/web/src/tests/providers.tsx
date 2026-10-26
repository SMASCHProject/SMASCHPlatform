import { ThemeProvider } from '@emotion/react';
import { createTheme, ThemeProvider as MUIThemeProvider } from '@mui/material/styles';
import { NextIntlClientProvider } from 'next-intl';
import { ReactNode } from 'react';
import { de } from '../dictionaries/de';
import { defaultTheme, muiTheme } from '../styles/themes';

/**
 * Test-only theme: the real MUI theme with the touch ripple disabled. The ripple schedules a state
 * update (`pulsate`) on a timer after render, which fires outside React's act() and floods the test
 * output with "not wrapped in act(...)" warnings on every button. The ripple is purely decorative,
 * so turning it off in tests changes nothing a test asserts.
 */
const testMuiTheme = createTheme(muiTheme, {
    components: { MuiButtonBase: { defaultProps: { disableRipple: true } } }
});

/**
 * Wraps components and hooks in the same runtime providers they get in the app: the real German
 * dictionary (next-intl) and the MUI + Emotion theme, so a test asserts the translated text a user
 * sees and components get the `theme.colors` they read.
 *
 * The stack is built from the theme parts directly rather than reusing `ThemeRegistry`:
 * `ThemeRegistry` also mounts `NextAppDirEmotionCacheProvider` (`useServerInsertedHTML`) and
 * `CssBaseline`, neither of which belongs in a unit test.
 *
 * No `SessionProvider`: the `useUser` family is mocked globally in `jest.setup.js`, so components
 * that read the session do not render one here.
 */
const AllProviders = ({ children }: { children: ReactNode }) => (
    <NextIntlClientProvider locale='de' messages={de}>
        <MUIThemeProvider theme={testMuiTheme}>
            <ThemeProvider theme={(theme) => ({ ...defaultTheme, ...theme })}>
                {children}
            </ThemeProvider>
        </MUIThemeProvider>
    </NextIntlClientProvider>
);

export { AllProviders };
