import { Form, FormInput } from '../../../../../types';
import { RPost } from '../../../../../types/BuildingBlock';
import { setLanguageForUGC } from '../../../../../utils/translate';

interface PostForm extends Form {
    title: FormInput<string>;
    post: FormInput<string>;
    link: FormInput<string | undefined>;
    media: FormInput<string[] | undefined>;
}

// Type for creating new post media (id is assigned by backend)
type PostMediaInput = { url: string; is360: boolean };

export const mapPostFormToBody = async (
    form: PostForm,
    mediaItems: PostMediaInput[],
    isAdmin: boolean
): Promise<Partial<RPost>> => {
    return {
        postTitle: await setLanguageForUGC({ text: form.title.value }),
        postText: await setLanguageForUGC({ text: form.post.value }),
        links: form.link.value,
        media: mediaItems as any, // Backend will assign IDs to media components
        isApproved: isAdmin,
        comments: []
    };
};

export type { PostForm };
