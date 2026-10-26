'use client';
import React from 'react';
import {
    Footer,
    MAIN_CONTENT_ID,
    MainAppHeader,
    MainAppSidenav,
    SkipLink
} from '../../../components';
import { Stack } from '@mui/material';
import { useBreakpoint, usePath, useToggle } from '../../../hooks';
import { isCompact } from '../../../types';
import { ROUTES, smallDrawerWidth } from '../../../../constants';
import { CookieBanner } from '../../../components/cookie-banner/CookieBanner';
import backgroundPattern from '../../../../public/images/pattern_black.svg';

export default function MainAppLayout({ children }: { children: React.ReactNode }) {
    const [isDrawerOpen, toggleDrawer] = useToggle();
    const breakpoint = useBreakpoint();
    const path = usePath();

    const isSignupRoute = path.startsWith(ROUTES.Signup) || path.startsWith(ROUTES.Login);
    const isCompactLayout = isCompact(breakpoint);

    const renderSideMenu = () => {
        return (
            <MainAppSidenav
                isPermanent={!isCompactLayout}
                isOpen={isDrawerOpen}
                toggleDrawer={toggleDrawer}
            />
        );
    };

    const noMargin = isCompactLayout || isSignupRoute;

    return (
        <Stack
            sx={{
                minHeight: '100vh',
                flexDirection: 'row',
                backgroundImage: `url(${backgroundPattern.src})`
            }}
        >
            {/* First focusable element on the page -- has to stay ahead of the navigation. */}
            <SkipLink />
            {!isSignupRoute && renderSideMenu()}
            <Stack
                sx={{
                    minHeight: '100vh',
                    justifyContent: 'space-between',
                    width: `calc(100% - ${noMargin ? '0px' : `${smallDrawerWidth + 'px'}`})`
                }}
                marginLeft={noMargin ? undefined : `${smallDrawerWidth + 'px'}`}
            >
                <Stack height={'100%'}>
                    <MainAppHeader isMinimal={isSignupRoute} />
                    {/*
                        The main landmark, and the one screen readers gain the most from: it lets
                        users skip the side navigation, which is otherwise tabbed through on every
                        single page. `flex: 1` keeps the previous layout -- children used to be a
                        direct flex child of the column above, and several screens set flex
                        themselves, which would come to nothing inside a non-growing wrapper.

                        `tabIndex={-1}` makes it a focus target: without it the skip link would only
                        move the scroll position in some browsers, leaving the focus behind in the
                        navigation.
                    */}
                    <Stack component='main' id={MAIN_CONTENT_ID} tabIndex={-1} flex={1}>
                        {children}
                    </Stack>
                </Stack>
                {!isSignupRoute && <Footer />}
            </Stack>
            <CookieBanner />
        </Stack>
    );
}
