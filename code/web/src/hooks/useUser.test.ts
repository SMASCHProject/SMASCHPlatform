import { renderHook, waitFor } from '@testing-library/react';
import { useSession } from 'next-auth/react';
import { fetchCurrentUser } from '../api/users/fetchUsers';
import { logout } from '../auth/logout';
import { useCurrentUser, useIsSessionExpired, useUserId } from './useUser';

// jest.setup.js replaces this whole module with static logged-in mocks for
// component tests — here we test the real hook.
jest.unmock('./useUser');
jest.mock('next-auth/react', () => ({ useSession: jest.fn(), signOut: jest.fn() }));
jest.mock('../api/users/fetchUsers', () => ({ fetchCurrentUser: jest.fn() }));

const useSessionMock = useSession as jest.Mock;
const fetchCurrentUserMock = fetchCurrentUser as jest.Mock;
const logoutMock = logout as jest.Mock;

const NOW = new Date('2026-08-11T12:00:00.000Z');

const mockSessionExpires = (expires?: string) =>
    useSessionMock.mockReturnValue({ data: { expires } });

const mockSessionUserId = (id: unknown) => useSessionMock.mockReturnValue({ data: { user: { id } } });

describe('useIsSessionExpired', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(NOW);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    const renderChecker = () => renderHook(() => useIsSessionExpired()).result.current;

    it('returns false when no session exists', () => {
        useSessionMock.mockReturnValue({ data: null });

        expect(renderChecker()()).toBe(false);
    });

    it('returns false when the session has no expiry', () => {
        mockSessionExpires(undefined);

        expect(renderChecker()()).toBe(false);
    });

    it('returns false while the session is still valid', () => {
        mockSessionExpires(new Date(NOW.getTime() + 60_000).toISOString());

        expect(renderChecker()()).toBe(false);
    });

    it('returns true when the session expiry is in the past', () => {
        mockSessionExpires(new Date(NOW.getTime() - 1_000).toISOString());

        expect(renderChecker()()).toBe(true);
    });

    it('evaluates at call time — the same checker flips once the expiry passes', () => {
        mockSessionExpires(new Date(NOW.getTime() + 60_000).toISOString());
        const isExpired = renderChecker();

        expect(isExpired()).toBe(false);

        jest.setSystemTime(new Date(NOW.getTime() + 61_000));

        expect(isExpired()).toBe(true);
    });
});

describe('useCurrentUser', () => {
    beforeEach(() => {
        useSessionMock.mockReturnValue({ data: null });
    });

    const user = { id: 7, firstname: 'Alex', lastname: 'Beispiel' };

    it('starts in loading', () => {
        fetchCurrentUserMock.mockReturnValue(new Promise(() => {}));

        const { result } = renderHook(() => useCurrentUser());

        expect(result.current.status).toBe('loading');
        expect(result.current.user).toBeUndefined();
    });

    it('resolves to authenticated and exposes the user', async () => {
        fetchCurrentUserMock.mockResolvedValue({ user });

        const { result } = renderHook(() => useCurrentUser());

        await waitFor(() => expect(result.current.status).toBe('authenticated'));
        expect(result.current.user).toEqual(user);
    });

    it('signs out when the CMS reports the embedded Strapi JWT as expired', async () => {
        fetchCurrentUserMock.mockResolvedValue({ user: undefined, sessionExpired: true });

        renderHook(() => useCurrentUser());

        await waitFor(() => expect(logoutMock).toHaveBeenCalled());
    });

    /*
    The session-expiry branch used to call logout() un-awaited and return without setting a
    status, so a rejecting signOut left the consumer in 'loading' forever -- no user object, no
    logout affordance, no retry -- and the rejection escaped as an unhandled promise.
    */
    it('resolves to error when the sign-out after a session expiry fails', async () => {
        fetchCurrentUserMock.mockResolvedValue({ user: undefined, sessionExpired: true });
        logoutMock.mockRejectedValueOnce(new Error('signOut unreachable'));

        const { result } = renderHook(() => useCurrentUser());

        await waitFor(() => expect(result.current.status).toBe('error'));
    });

    it('resolves to error on a transient failure', async () => {
        fetchCurrentUserMock.mockResolvedValue({
            user: undefined,
            error: { message: 'Could not fetch current user', code: 500 }
        });

        const { result } = renderHook(() => useCurrentUser());

        await waitFor(() => expect(result.current.status).toBe('error'));
        expect(logoutMock).not.toHaveBeenCalled();
    });

    it('resolves to error when the fetch throws', async () => {
        fetchCurrentUserMock.mockRejectedValue(new Error('CMS unreachable'));

        const { result } = renderHook(() => useCurrentUser());

        await waitFor(() => expect(result.current.status).toBe('error'));
    });

    // This is the profile-menu bug: fetchCurrentUser returning neither user nor error used to
    // match no branch at all, stranding the consumer in 'loading' forever with no retry.
    it('resolves to unauthenticated when neither user nor error comes back', async () => {
        fetchCurrentUserMock.mockResolvedValue({ user: undefined });

        const { result } = renderHook(() => useCurrentUser());

        await waitFor(() => expect(result.current.status).toBe('unauthenticated'));
        expect(result.current.status).not.toBe('loading');
    });
});

describe('useUserId', () => {
    it('resolves a numeric session id to a number', async () => {
        mockSessionUserId(7);

        const { result } = renderHook(() => useUserId());

        await waitFor(() => expect(result.current).toBe(7));
    });

    it('resolves a string session id to a number', async () => {
        mockSessionUserId('42');

        const { result } = renderHook(() => useUserId());

        await waitFor(() => expect(result.current).toBe(42));
    });

    it('returns undefined without crashing when the session has no user id', async () => {
        // The hook's initial state is already `undefined`, so asserting `result.current` alone
        // would pass even if the effect's whole body were deleted. Spy on the `id` read that only
        // happens inside the effect (not the render-phase useSession() call) so this assertion
        // genuinely requires the effect to have run before it can pass.
        const idSpy = jest.fn(() => undefined);
        useSessionMock.mockReturnValue({
            data: {
                user: {
                    get id() {
                        return idSpy();
                    }
                }
            }
        });

        const { result } = renderHook(() => useUserId());

        await waitFor(() => expect(idSpy).toHaveBeenCalled());
        expect(result.current).toBeUndefined();
    });

    // useUserId has no branch that resets state back to undefined -- once an id has been set, a
    // later session change that carries no id is silently ignored and the last value sticks.
    it('keeps the last resolved id once the session later clears', async () => {
        mockSessionUserId(7);
        const { result, rerender } = renderHook(() => useUserId());
        await waitFor(() => expect(result.current).toBe(7));

        useSessionMock.mockReturnValue({ data: null });
        rerender();

        await waitFor(() => expect(result.current).toBe(7));
    });

    /*
    Regression lock for a previously latent bug: useUserId used to gate on truthiness
    (`const numericId = id ? Number(id) : undefined; if (numericId) setUserId(numericId)`), so a
    session id of 0 (number or the string "0") was dropped exactly like a missing id. It now guards
    on presence + NaN instead, so any id the session resolves to, 0 included, is stored. Strapi's
    autoincrement ids start at 1 so this never fired in production, but the contract is now correct
    for any id source that can be 0.
    */
    it('preserves a session id of 0 instead of dropping it as falsy', async () => {
        mockSessionUserId(0);

        const { result } = renderHook(() => useUserId());

        await waitFor(() => expect(result.current).toBe(0));
    });
});
