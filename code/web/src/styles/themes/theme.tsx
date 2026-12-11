import { alpha, Components, createTheme, PaletteOptions, Theme } from '@mui/material/styles';
import { Theme as EmotionTheme } from '@emotion/react';

const primary = {
    0: '#FDEFEE',
    10: '#F4D5D9',
    20: '#E2A4B4',
    30: '#CD6E89',
    40: '#BA3860',
    50: '#A50034',
    60: '#8D012D',
    70: '#7A0228',
    80: '#680222',
    90: '#560620',
    100: '#ffffff'
};

const secondary = {
    0: '#000000',
    10: '#161D1F',
    20: '#2B3134',
    30: '#41484A',
    40: '#595F62',
    50: '#72787B',
    60: '#8B9295',
    70: '#A6ACAF',
    80: '#C1C7CA',
    90: '#DDE3E6',
    95: '#ECF2F5',
    99: '#ECF2F5',
    100: '#ffffff'
};

const tertiary = {
    0: '#000000',
    10: '#001D35',
    20: '#003257',
    30: '#00497B',
    40: '#0862A0',
    50: '#347BBB',
    60: '#5295D7',
    70: '#6FB0F3',
    80: '#9DCAFF',
    90: '#D1E4FF',
    95: '#E9F1FF',
    99: '#FFFBFF',
    100: '#FFFFFF'
};

const error = {
    0: '#000000',
    10: '#410002',
    20: '#690004',
    30: '#930009',
    40: '#BA1A1A',
    50: '#DE372F',
    60: '#FF5449',
    70: '#FF897D',
    80: '#FFB4AB',
    90: '#FFDAD5',
    95: '#FFEDEA',
    99: '#FFFBFF',
    100: '#FFFFFF'
};

const neutral = {
    0: '#000000',
    10: '#1C1B1F',
    20: '#303034',
    30: '#46464A',
    40: '#5E5E62',
    50: '#76767A',
    60: '#919094',
    70: '#ACAAAF',
    80: '#C7C6CA',
    90: '#E4E2E6',
    95: '#F5F3F6',
    99: '#FEFBFF',
    100: '#FFFFFF'
};

const neutralVariant = {
    0: '#000000',
    10: '#1A1B23',
    20: '#2E3038',
    30: '#45464F',
    40: '#5D5E67',
    50: '#767680',
    60: '#8F909A',
    70: '#AAAAB4',
    80: '#C6C6D0',
    90: '#E2E1EC',
    95: '#F0F0FA',
    99: '#FEFBFF',
    100: '#FFFFFF'
};

// For those, where the font is not installed, we will use fallback Arial.
const primaryFont = { style: { fontFamily: 'var(--primary-font), Arial, sans-serif' } };

const defaultTheme: Omit<EmotionTheme, 'palette' | 'spacing'> = {
    colors: {
        primary: '#A50034',
        primaryLight: '#FECDD2',
        onPrimary: '#FFFFFF',
        primaryDark: primary[30],
        onPrimaryDark: primary[90],
        onprimary: primary[40],
        secondary: '#607D8B',
        secondaryLight: '#CFD8DC',
        onSecondary: '#1D3E4F',
        secondaryContainer: secondary[95],
        onSecondaryContainer: secondary[10],
        tertiary: tertiary[40],
        onTertiary: tertiary[90],
        tertiaryContainer: tertiary[90],
        onTertiaryContainer: tertiary[10],
        error: error[40],
        onError: error[100],
        errorContainer: error[90],
        onErrorContainer: error[10],
        surfaceContainer: '#F5F5F5',
        surfaceContainerHigh: '#E3E3E3',
        surfaceContainerHighest: '#C6C6C6',
        onBackground: neutral[10],
        surface: '#FFFFFF',
        onSurface: '#282828',
        surfaceSecondary: '#FAFAFA',
        onSurfaceDim: '#9D9D9D',
        onSurfaceSecondary: '#646363',
        onSurfaceSecondaryDark: neutralVariant[80],
        outline: '#757575',
        outlineVariant: neutralVariant[95],
        // added colors
        disabled: alpha(neutral[10], 0.12),
        disabledText: alpha(neutral[10], 0.38),
        hoverBackground: '#f3f3f3',
        fadedPrimary: '#f8edf6',
        backdrop: '#9c9ea31a',
        text: neutral[30],
        gradient1: neutral[100],
        gradient2: '#444444',
        onTertiaryVariant: tertiary[30],
        white: '#ffffff',
        black: '#000000',
        teal50: '#E2F2F1'
    },
    fonts: {
        montserrat: primaryFont.style.fontFamily
    },
    zIndex: {
        mobileStepper: 1000,
        fab: 1050,
        speedDial: 1050,
        appBar: 1100,
        drawer: 1200,
        modal: 1300,
        snackbar: 1400,
        tooltip: 1500
    }
};

const generalColors: Partial<PaletteOptions> = {
    primary: {
        main: defaultTheme.colors.primary
    },
    secondary: {
        main: defaultTheme.colors.secondary
    },
    // tertiary
    info: {
        main: defaultTheme.colors.tertiary
    },
    error: {
        main: defaultTheme.colors.error
    },
    common: {
        black: neutral[0],
        white: neutral[100]
    },
    action: { hoverOpacity: 0.08, disabledOpacity: 0.12 }
};

const getComponentTheme = (): Components<Omit<Theme, 'components'>> => ({
    // Overwrite component styles here
    MuiCssBaseline: {
        styleOverrides: {
            html: {
                width: '100%',
                height: '100%',
                minHeight: '100%'
            },
            body: {
                width: '100%',
                height: '100%',
                minHeight: '100%'
            }
        }
    },
    MuiSelect: {
        styleOverrides: {
            standard: {
                height: 40
            },
            select: () => ({
                borderColor: defaultTheme.colors.primary,
                color: defaultTheme.colors.onSurfaceSecondary
            })
        }
    },
    MuiCard: {
        defaultProps: {
            elevation: 0
        },
        styleOverrides: {
            root: {
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                borderRadius: '12px'
            }
        }
    },
    MuiAutocomplete: {
        styleOverrides: {
            noOptions: {
                color: defaultTheme.colors.onSurfaceSecondary
            }
        }
    }
});

const muiTheme = createTheme({
    palette: {
        mode: 'light',
        ...generalColors,
        text: {
            primary: defaultTheme.colors.onSurface,
            disabled: defaultTheme.colors.onSurfaceSecondary
        },
        background: {
            default: defaultTheme.colors.surfaceContainer,
            paper: defaultTheme.colors.surface
        },
        common: {
            black: neutral[0],
            white: neutral[100]
        }
    },
    components: getComponentTheme(),
    typography: {
        fontFamily: primaryFont.style.fontFamily,
        fontSize: 14
    },
    breakpoints: {
        values: {
            compact: 0,
            medium: 600,
            expanded: 840
        }
    }
});

// Module Augmentation to be able to add/remove default style attributes from Mui Theme
declare module '@mui/material/styles' {
    interface BreakpointOverrides {
        // removes default breakpoints from theme
        xs: false;
        sm: false;
        md: false;
        lg: false;
        xl: false;
        // add custom breakpoints to theme
        compact: true;
        medium: true;
        expanded: true;
    }
}

export { muiTheme, defaultTheme };
