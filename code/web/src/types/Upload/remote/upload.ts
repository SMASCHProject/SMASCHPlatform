import { StrapiDocument } from '../../General';

interface RFile extends StrapiDocument {
    alternativeText: null | string;
    caption: null | string;
    createdAt: string;
    ext: string;
    formats?: {
        thumbnail: {
            ext: string;
            url: string;
            hash: string;
        };
    };
    hash: string;
    height: number;
    mime: string;
    name: string;
    previewUrl: null;
    provider: string;
    provider_metadata: null;
    size: number;
    updatedAt: string;
    url: string;
    width: number;
    is360?: boolean | null;
}

// Every value must match a folder the CMS creates on boot in src/bootstrap/setupFolders.js
enum RParentFolder {
    PROFILE_PICTURES = 'profilePictures',
    PP_FOLDER = 'protopracticesImages',
    SCHOOLS = 'schoolPictures'
}

export type { RFile };
export { RParentFolder };
