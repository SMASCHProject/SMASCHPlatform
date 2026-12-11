import 'server-only';

import { getLogger } from '../../logger/logger';
import { UploadPurpose } from '../../types/Upload';
import { checkUploadable } from '../../utils/uploadPolicy';

const logger = getLogger('uploadPolicy');

/**
 * The server part of the upload policy. Returns the files under `field` if every file in the
 * FormData passes the policy of `purpose`, otherwise undefined -- the rejection is logged, the
 * caller only answers with its usual failure.
 *
 * Every file entry is checked, not only those under `field`: profile and school uploads hand the
 * FormData to the CMS as it is. `context` identifies the entity in the log line.
 */
const getUploadableFiles = (
    formData: FormData,
    field: string,
    purpose: UploadPurpose,
    context: Record<string, unknown>
): File[] | undefined => {
    const entries = formData.getAll(field);
    const files = entries.filter((entry): entry is File => typeof entry !== 'string');

    if (files.length === 0 || files.length !== entries.length) {
        logger.warn({ ...context, purpose, field }, 'Upload rejected: no file or not a file');
        return undefined;
    }

    for (const [, entry] of formData.entries()) {
        if (typeof entry === 'string') continue;

        const error = checkUploadable(entry, purpose);
        if (error) {
            logger.warn(
                { ...context, purpose, mimeType: entry.type, size: entry.size, error },
                'Upload rejected by the upload policy'
            );
            return undefined;
        }
    }

    return files;
};

export { getUploadableFiles };
