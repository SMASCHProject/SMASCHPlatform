'use server';

import { Endpoint } from '../../../constants';
import { getSessionOrApiToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { postToCMS } from '../postToCMS';

const logger = getLogger('sendConfirmationEmail');

export const sendConfirmationEmail = async (data: { email: string }) => {
    // Any failure, including resolving the token, has to end up as an `error`:
    // a rejected action left the resend form without any feedback.
    try {
        const jwt = await getSessionOrApiToken();

        const res = await postToCMS({
            endpoint: Endpoint.RESEND_CONFIRMATION,
            jwt,
            body: JSON.stringify(data)
        });

        return { error: res.error };
    } catch (err) {
        logger.error({ err }, 'Resending the confirmation email failed');
        return { error: { message: `Couldn't resend confirmation email: ${err}` } };
    }
};
