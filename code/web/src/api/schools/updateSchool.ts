'use server';

import { Endpoint } from '../../../constants';
import { getCurrentUserToken } from '../../auth/authSession';
import { getLogger } from '../../logger/logger';
import { RSchool, RSchoolBody } from '../../types/School';
import { putToCMS } from '../putToCMS';

const logger = getLogger('updateSchool');

export const updateSchool = async (schoolId: string, data: Partial<RSchoolBody>) => {
    try {
        const jwt = await getCurrentUserToken();
        if (!jwt) return undefined;

        return await putToCMS<RSchool>({
            endpoint: Endpoint.SCHOOLS,
            id: schoolId,
            jwt,
            body: JSON.stringify({ data: data })
        });
    } catch (error) {
        logger.error({ err: error, schoolId }, 'Could not update school');
        return undefined;
    }
};
