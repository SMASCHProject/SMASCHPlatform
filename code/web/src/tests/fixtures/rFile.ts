import { RFile } from '../../types/Upload';

/**
 * Remote upload/media fixture. The mappers read only a subset of an upload (`id`, `documentId`,
 * `url`, `name`, `mime`, `alternativeText`, `caption`, `size`), so the default is that subset cast
 * to the full `RFile` -- not every scalar the CMS attaches to a real upload. Override `mime` to
 * steer the derived `UploadType`; that is what the file mappers branch on.
 */
const rFile = (overrides: Partial<RFile> = {}): RFile =>
    ({
        id: 1,
        documentId: 'file-1',
        url: '/uploads/file-1',
        alternativeText: null,
        caption: null,
        name: 'file-1',
        mime: 'image/jpeg',
        size: 12,
        ...overrides
    }) as unknown as RFile;

export { rFile };
