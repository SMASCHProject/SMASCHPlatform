import '@emotion/react';
import { PaletteOptions } from '@mui/material';

declare module '@emotion/react' {
    export interface Theme {
        colors: {
            primary: string;
            primaryLight: string;
            onPrimary: string;
            onprimary: string;
            primaryDark: string;
            onPrimaryDark: string;
            secondary: string;
            secondaryLight: string;
            onSecondary: string;
            secondaryContainer: string;
            onSecondaryContainer: string;
            tertiary: string;
            onTertiary: string;
            tertiaryContainer: string;
            onTertiaryContainer: string;
            error: string;
            onError: string;
            errorContainer: string;
            onErrorContainer: string;
            surfaceContainer: string;
            surfaceContainerHigh: string;
            surfaceContainerHighest: string;
            onBackground: string;
            surface: string;
            onSurface: string;
            onSurfaceDim: string;
            surfaceSecondary: string;
            onSurfaceSecondary: string;
            onSurfaceSecondaryDark: string;
            outline: string;
            outlineVariant: string;
            disabled: string;
            disabledText: string;
            hoverBackground: string;
            fadedPrimary: string;
            backdrop: string;
            text: string;
            gradient1: string;
            gradient2: string;
            onTertiaryVariant: string;
            white: string;
            black: string;
            teal50: string;
        };
        fonts: {
            montserrat: string;
        };
        spacing: (factor: number) => string;
        palette: PaletteOptions;
        zIndex: {
            mobileStepper: number;
            fab: number;
            speedDial: number;
            appBar: number;
            drawer: number;
            modal: number;
            snackbar: number;
            tooltip: number;
        };
    }
}
