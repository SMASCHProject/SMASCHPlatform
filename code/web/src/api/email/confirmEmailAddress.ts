'use server';

import { Endpoint, getStrapiEndpoint } from '../../../constants';
import { getSessionOrApiToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';

const logger = getLogger('confirmEmailAddress');

export const confirmEmailAddress = async (confirmation: string) => {
    // Any failure, including resolving the token, has to end up as `success: false`:
    // a rejected action left the confirm button without any feedback.
    try {
        const accessToken = await getSessionOrApiToken();
        const query = new URLSearchParams({ confirmation }).toString();

        const res = await fetch(`${getStrapiEndpoint(Endpoint.CONFIRMATION)}?${query}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            cache: 'no-cache'
        });

        return { success: res.ok };
    } catch (err) {
        logger.error({ err }, 'Email confirmation failed');
        return { success: false };
    }
};
