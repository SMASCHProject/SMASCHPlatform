import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';
import { fetchCurrentUser } from '../api/users/fetchUsers';
import { logout } from '../auth/logout';
import { getLogger } from '../logger/logger';
import { User } from '../types/User';

const logger = getLogger('useUser');

const useUserId = () => {
    const session = useSession();
    const [userId, setUserId] = useState<number>();

    useEffect(() => {
        const fetchSession = async () => {
            try {
                const id = session?.data?.user?.id;
                // Guard on presence, not truthiness -- a valid id of 0 must not be dropped.
                const numericId = id != null && id !== '' ? Number(id) : undefined;
                if (numericId !== undefined && !Number.isNaN(numericId)) setUserId(numericId);
            } catch (_error) {
                logger.error('Failed to read the user id from the session');
            }
        };

        fetchSession();
    }, [session]);

    return userId;
};

const useIsSessionExpired = (): (() => boolean) => {
    const expires = useSession()?.data?.expires;
    return useCallback(() => !!expires && new Date(expires).getTime() < Date.now(), [expires]);
};

/*
 * 'loading'         → fetch in flight
 * 'authenticated'   → user resolved
 * 'unauthenticated' → the client session says authenticated, the server has none
 * 'error'           → transient failure, or the sign-out after a session expiry failed
 *
 * Every branch has to end in one of these. An unhandled case strands the consumer in 'loading',
 * because there is no retry -- that was the profile-menu bug.
 */
type CurrentUserStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

const useCurrentUser = () => {
    const [user, setUser] = useState<User>();
    const [status, setStatus] = useState<CurrentUserStatus>('loading');

    useEffect(() => {
        let cancelled = false;
        const getUser = async () => {
            try {
                const { user, error, sessionExpired } = await fetchCurrentUser();
                if (cancelled) return;

                // Stale Strapi JWT behind a live NextAuth session. signOut reloads the route,
                // so on the happy path this component goes away -- hence no status.
                if (sessionExpired) {
                    try {
                        await logout();
                    } catch (err) {
                        // 'error' keeps the logout menu reachable for a manual retry.
                        logger.error({ err }, 'logout after session expiry failed');
                        if (!cancelled) setStatus('error');
                    }
                    return;
                }
                if (error) {
                    logger.error({ err: error }, 'fetchCurrentUser returned error');
                    setStatus('error');
                    return;
                }
                if (user) {
                    setUser(user);
                    setStatus('authenticated');
                    return;
                }
                logger.warn('fetchCurrentUser: no server session while client is authenticated');
                setStatus('unauthenticated');
            } catch (err) {
                if (cancelled) return;
                logger.error({ err }, 'fetchCurrentUser threw');
                setStatus('error');
            }
        };

        getUser();
        return () => {
            cancelled = true;
        };
    }, []);

    return { user, status };
};

const useUser = () => ({ user: useCurrentUser().user });

export { useCurrentUser, useIsSessionExpired, useUser, useUserId };
