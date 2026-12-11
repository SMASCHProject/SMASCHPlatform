'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { usePath, useUser } from '../../../hooks';
import { useTranslations } from 'next-intl';
import { ROUTES } from '../../../../constants';
import { BigSidenavItem } from '../bigitem/BigSidenavItem';
import { SmallSidenavItem } from '../smallitem/SmallSidenavItem';
import { MenuItemStack } from './styles';
import { Sidenav, SidenavProps } from '../Sidenav';
import {
    BackupTable,
    BackupTableOutlined,
    Dashboard,
    DashboardOutlined,
    GridView,
    GridViewOutlined,
    Help,
    HelpOutline,
    HomeWork,
    HomeWorkOutlined
} from '@mui/icons-material';
import { isPupilAccount } from '../../../utils';

type MainAppSidenavProps = Omit<SidenavProps, 'children'> & {
    toggleDrawer: (bool?: boolean) => void;
};

const MainAppSidenav: React.FC<MainAppSidenavProps> = ({ isPermanent, isOpen, toggleDrawer }) => {
    const router = useRouter();
    const path = usePath();
    const t_sidenav = useTranslations('navigation_footer');
    const { user } = useUser();
    if (!user) return null;
    const isPupilAcc = isPupilAccount(user);

    const renderMenuItem = (
        icon: React.JSX.Element,
        selectedIcon: React.JSX.Element,
        title: string,
        target: string,
        selected: boolean
    ) => {
        const handleMenuItemClick = () => {
            toggleDrawer(false);
            router.push(target);
        };

        if (!isOpen) {
            return (
                <SmallSidenavItem
                    icon={icon}
                    selectedIcon={selectedIcon}
                    title={title}
                    isSelected={selected}
                    handleOnClick={handleMenuItemClick}
                />
            );
        }
        return (
            <BigSidenavItem
                icon={icon}
                selectedIcon={selectedIcon}
                title={title}
                isSelected={selected}
                handleOnClick={handleMenuItemClick}
                fullWidth={false}
            />
        );
    };

    return (
        <Sidenav isPermanent={isPermanent} isOpen={isOpen} toggleDrawer={toggleDrawer}>
            <MenuItemStack
                gap={2}
                isPermanent={isPermanent}
                height={'100%'}
                flexDirection={'column'}
                justifyContent={'space-between'}
                mt={7}
            >
                {isPupilAcc
                    ? null
                    : renderMenuItem(
                          <DashboardOutlined />,
                          <Dashboard />,
                          t_sidenav('dashboard'),
                          ROUTES.Dashboard,
                          path === ROUTES.Dashboard
                      )}
                {renderMenuItem(
                    <HomeWorkOutlined />,
                    <HomeWork />,
                    t_sidenav('schools'),
                    ROUTES.Schools,
                    path.includes(ROUTES.Schools)
                )}
                {isPupilAcc
                    ? null
                    : renderMenuItem(
                          <GridViewOutlined />,
                          <GridView />,
                          t_sidenav('previews'),
                          ROUTES.Previews,
                          path.includes(ROUTES.Previews)
                      )}
                {renderMenuItem(
                    <BackupTableOutlined />,
                    <BackupTable />,
                    t_sidenav('protopractice'),
                    ROUTES.Protopractices,
                    path.includes(ROUTES.Protopractices)
                )}
                {/* Last element, will automatically be placed at the bottom of the screen through CSS */}
                {renderMenuItem(
                    <HelpOutline />,
                    <Help />,
                    t_sidenav('help'),
                    ROUTES.Service,
                    path === ROUTES.Service
                )}
            </MenuItemStack>
        </Sidenav>
    );
};

export { MainAppSidenav };
