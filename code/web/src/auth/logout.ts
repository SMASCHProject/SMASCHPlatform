import { signOut } from 'next-auth/react';

export const logout = (callbackUrl?: string) => signOut({ callbackUrl });
