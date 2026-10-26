import type { Schema, Struct } from '@strapi/strapi';

export interface BbComponentsAccordion extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_accordions';
    info: {
        description: '';
        displayName: 'Accordion';
    };
    attributes: {
        accordionText: Schema.Attribute.RichText;
        accordionTitle: Schema.Attribute.String;
    };
}

export interface BbComponentsAnswer extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_answers';
    info: {
        description: '';
        displayName: 'Answer';
    };
    attributes: {
        answerText: Schema.Attribute.Component<'general.user-generated-content', false>;
        author: Schema.Attribute.Relation<'oneToOne', 'plugin::users-permissions.user'>;
        date: Schema.Attribute.Date;
    };
}

export interface BbComponentsMeeting extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_meetings';
    info: {
        description: '';
        displayName: 'Meeting';
    };
    attributes: {
        additionalInformation: Schema.Attribute.Component<'general.user-generated-content', false>;
        creator: Schema.Attribute.Relation<'oneToOne', 'plugin::users-permissions.user'>;
        date: Schema.Attribute.Date;
        endTime: Schema.Attribute.Time;
        location: Schema.Attribute.String;
        meetingDescription: Schema.Attribute.Component<'general.user-generated-content', false>;
        meetingLink: Schema.Attribute.String;
        meetingTitle: Schema.Attribute.Component<'general.user-generated-content', false>;
        meetingType: Schema.Attribute.Enumeration<['online', 'analog', 'hybrid']>;
        startTime: Schema.Attribute.Time;
    };
}

export interface BbComponentsPost extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_posts';
    info: {
        description: '';
        displayName: 'Post';
    };
    attributes: {
        author: Schema.Attribute.Relation<'oneToOne', 'plugin::users-permissions.user'>;
        comments: Schema.Attribute.Component<'bb-components.answer', true>;
        date: Schema.Attribute.Date;
        isApproved: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        links: Schema.Attribute.Text;
        media: Schema.Attribute.Component<'bb-components.post-media', true>;
        postText: Schema.Attribute.Component<'general.user-generated-content', false>;
        postTitle: Schema.Attribute.Component<'general.user-generated-content', false>;
    };
}

export interface BbComponentsPostContainer extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_post_containers';
    info: {
        description: '';
        displayName: 'Post Container';
    };
    attributes: {
        containerDescription: Schema.Attribute.Text;
        containerTitle: Schema.Attribute.String;
        postSections: Schema.Attribute.Component<'bb-components.post-section', true>;
        settings: Schema.Attribute.Component<'bb-components.settings', false>;
    };
}

export interface BbComponentsPostIt extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_post_its';
    info: {
        description: '';
        displayName: 'Post It';
    };
    attributes: {
        author: Schema.Attribute.Relation<'oneToOne', 'plugin::users-permissions.user'>;
        imageUrl: Schema.Attribute.String;
        isApproved: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        postItText: Schema.Attribute.Component<'general.user-generated-content', false>;
    };
}

export interface BbComponentsPostItContainer extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_post_it_containers';
    info: {
        description: '';
        displayName: 'Post It Container';
    };
    attributes: {
        containerDescription: Schema.Attribute.Text;
        containerTitle: Schema.Attribute.String;
        postItSections: Schema.Attribute.Component<'bb-components.post-it-section', true>;
        settings: Schema.Attribute.Component<'bb-components.settings', false>;
    };
}

export interface BbComponentsPostItSection extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_post_it_sections';
    info: {
        description: '';
        displayName: 'Post It Section';
    };
    attributes: {
        post_its: Schema.Attribute.Component<'bb-components.post-it', true>;
        sectionTitle: Schema.Attribute.String;
    };
}

export interface BbComponentsPostMedia extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_post_medias';
    info: {
        description: 'Media item for posts with optional 360 video flag';
        displayName: 'PostMedia';
    };
    attributes: {
        is360: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        url: Schema.Attribute.String & Schema.Attribute.Required;
    };
}

export interface BbComponentsPostSection extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_post_sections';
    info: {
        description: '';
        displayName: 'Post Section';
    };
    attributes: {
        posts: Schema.Attribute.Component<'bb-components.post', true>;
        sectionTitle: Schema.Attribute.String;
    };
}

export interface BbComponentsQuestion extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_questions';
    info: {
        description: '';
        displayName: 'Question';
    };
    attributes: {
        answers: Schema.Attribute.Component<'bb-components.answer', true>;
        question: Schema.Attribute.Text & Schema.Attribute.Required;
    };
}

export interface BbComponentsQuestionContainer extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_question_containers';
    info: {
        description: '';
        displayName: 'Meeting Container';
    };
    attributes: {
        containerDescription: Schema.Attribute.Text;
        containerTitle: Schema.Attribute.String;
        meetings: Schema.Attribute.Component<'bb-components.meeting', true>;
    };
}

export interface BbComponentsReflectionQuestion extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_reflection_questions';
    info: {
        description: '';
        displayName: 'Reflection Question Container';
    };
    attributes: {
        containerTitle: Schema.Attribute.String;
        questions: Schema.Attribute.Component<'bb-components.question', true>;
        settings: Schema.Attribute.Component<'bb-components.settings', false>;
    };
}

export interface BbComponentsSettings extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_settings';
    info: {
        displayName: 'Settings';
    };
    attributes: {
        isAdminConfirm: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        isEditableSchool1: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
        isEditableSchool2: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
        isVisibleSchool1: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
        isVisibleSchool2: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    };
}

export interface BbComponentsTimelinePoint extends Struct.ComponentSchema {
    collectionName: 'components_bb_components_timeline_points';
    info: {
        displayName: 'Timeline Point';
    };
    attributes: {
        textLeft: Schema.Attribute.String;
        textRight: Schema.Attribute.String;
    };
}

export interface BuildingBlockBb360Video extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_360_videos';
    info: {
        description: '360-Grad Video BuildingBlock mit VR-Unterst\u00FCtzung';
        displayName: 'BB 360 Video';
    };
    attributes: {
        autoRotate: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        initialPitch: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
        initialYaw: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
        poster: Schema.Attribute.Media<'images'>;
        showQrCode: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        video: Schema.Attribute.Media<'videos'> & Schema.Attribute.Required;
    };
}

export interface BuildingBlockBbAccordion extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_accordions';
    info: {
        description: '';
        displayName: 'BB Accordion';
    };
    attributes: {
        accordions: Schema.Attribute.Component<'bb-components.accordion', true>;
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        showQrCode: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    };
}

export interface BuildingBlockBbDocumentDownload extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_document_downloads';
    info: {
        description: '';
        displayName: 'BB DocumentDownload';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        media: Schema.Attribute.Media<'images' | 'files', true>;
        showQrCode: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    };
}

export interface BuildingBlockBbH5P extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_h5_ps';
    info: {
        description: '';
        displayName: 'BB H5P';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        content: Schema.Attribute.Text;
        showQrCode: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        subtitle: Schema.Attribute.RichText;
    };
}

export interface BuildingBlockBbMarkdown extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_markdowns';
    info: {
        description: '';
        displayName: 'BB Text';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        showQrCode: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    };
}

export interface BuildingBlockBbMedia extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_medias';
    info: {
        description: '';
        displayName: 'BB Media';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        media: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios', true>;
        showQrCode: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        subtitle: Schema.Attribute.RichText;
    };
}

export interface BuildingBlockBbMeeting extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_meetings';
    info: {
        description: '';
        displayName: 'BB MeetingBoard';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        isTogether: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        meetingContainer: Schema.Attribute.Component<'bb-components.question-container', true> &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMax<
                {
                    max: 2;
                    min: 1;
                },
                number
            >;
        showQrCode: Schema.Attribute.Boolean;
    };
}

export interface BuildingBlockBbPostBoard extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_post_boards';
    info: {
        description: '';
        displayName: 'BB PostBoard';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        isTogether: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        postContainer: Schema.Attribute.Component<'bb-components.post-container', true> &
            Schema.Attribute.SetMinMax<
                {
                    max: 2;
                    min: 1;
                },
                number
            >;
        showQrCode: Schema.Attribute.Boolean;
    };
}

export interface BuildingBlockBbPostItBoard extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_post_it_boards';
    info: {
        description: '';
        displayName: 'BB PostItBoard';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        isTogether: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        postItContainer: Schema.Attribute.Component<'bb-components.post-it-container', true>;
        showQrCode: Schema.Attribute.Boolean;
    };
}

export interface BuildingBlockBbReflectionQuestion extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_reflection_questions';
    info: {
        description: '';
        displayName: 'BB Reflection Question';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        isTogether: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        questionsContainer: Schema.Attribute.Component<'bb-components.reflection-question', true> &
            Schema.Attribute.SetMinMax<
                {
                    max: 2;
                    min: 1;
                },
                number
            >;
        showQrCode: Schema.Attribute.Boolean;
    };
}

export interface BuildingBlockBbTimeline extends Struct.ComponentSchema {
    collectionName: 'components_building_block_bb_timelines';
    info: {
        displayName: 'BB Timeline';
    };
    attributes: {
        blockDescription: Schema.Attribute.RichText;
        blockTitle: Schema.Attribute.String;
        showQrCode: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        timelinePoint: Schema.Attribute.Component<'bb-components.timeline-point', true>;
    };
}

export interface GeneralAddress extends Struct.ComponentSchema {
    collectionName: 'components_general_addresses';
    info: {
        displayName: 'address';
    };
    attributes: {
        fullAddress: Schema.Attribute.String & Schema.Attribute.Required;
        latitude: Schema.Attribute.Float;
        longitude: Schema.Attribute.Float;
    };
}

export interface GeneralLink extends Struct.ComponentSchema {
    collectionName: 'components_projects_links';
    info: {
        description: '';
        displayName: 'link';
        icon: '';
    };
    attributes: {
        label: Schema.Attribute.String & Schema.Attribute.Required;
        url: Schema.Attribute.String & Schema.Attribute.Required;
    };
}

export interface GeneralStringArray extends Struct.ComponentSchema {
    collectionName: 'components_general_string_arrays';
    info: {
        displayName: 'String Array';
    };
    attributes: {
        string: Schema.Attribute.String;
    };
}

export interface GeneralUserGeneratedContent extends Struct.ComponentSchema {
    collectionName: 'components_general_user_generated_contents';
    info: {
        description: '';
        displayName: 'User Generated Content';
    };
    attributes: {
        lang: Schema.Attribute.Enumeration<
            [
                'DE',
                'EN',
                'DA',
                'PL',
                'NL',
                'FR',
                'AF',
                'AR',
                'BN',
                'BG',
                'CA',
                'CS',
                'EL',
                'ET',
                'FI',
                'HE',
                'HI',
                'HU',
                'ID',
                'IT',
                'JA',
                'KO',
                'LT',
                'LV',
                'NO',
                'PT',
                'RO',
                'RU',
                'SK',
                'SL',
                'ES',
                'SR',
                'SV',
                'TR',
                'UK',
                'ZH'
            ]
        >;
        text: Schema.Attribute.Text;
    };
}

export interface ProtopracticProtopracticBase extends Struct.ComponentSchema {
    collectionName: 'components_protopractic_protopractic_bases';
    info: {
        description: '';
        displayName: 'Protopractic Base';
    };
    attributes: {
        members: Schema.Attribute.Relation<'oneToMany', 'plugin::users-permissions.user'>;
        owners: Schema.Attribute.Relation<'oneToMany', 'plugin::users-permissions.user'>;
        schools: Schema.Attribute.Relation<'oneToMany', 'api::school.school'>;
        title: Schema.Attribute.String & Schema.Attribute.Required;
    };
}

declare module '@strapi/strapi' {
    export namespace Public {
        export interface ComponentSchemas {
            'bb-components.accordion': BbComponentsAccordion;
            'bb-components.answer': BbComponentsAnswer;
            'bb-components.meeting': BbComponentsMeeting;
            'bb-components.post': BbComponentsPost;
            'bb-components.post-container': BbComponentsPostContainer;
            'bb-components.post-it': BbComponentsPostIt;
            'bb-components.post-it-container': BbComponentsPostItContainer;
            'bb-components.post-it-section': BbComponentsPostItSection;
            'bb-components.post-media': BbComponentsPostMedia;
            'bb-components.post-section': BbComponentsPostSection;
            'bb-components.question': BbComponentsQuestion;
            'bb-components.question-container': BbComponentsQuestionContainer;
            'bb-components.reflection-question': BbComponentsReflectionQuestion;
            'bb-components.settings': BbComponentsSettings;
            'bb-components.timeline-point': BbComponentsTimelinePoint;
            'building-block.bb-360-video': BuildingBlockBb360Video;
            'building-block.bb-accordion': BuildingBlockBbAccordion;
            'building-block.bb-document-download': BuildingBlockBbDocumentDownload;
            'building-block.bb-h5-p': BuildingBlockBbH5P;
            'building-block.bb-markdown': BuildingBlockBbMarkdown;
            'building-block.bb-media': BuildingBlockBbMedia;
            'building-block.bb-meeting': BuildingBlockBbMeeting;
            'building-block.bb-post-board': BuildingBlockBbPostBoard;
            'building-block.bb-post-it-board': BuildingBlockBbPostItBoard;
            'building-block.bb-reflection-question': BuildingBlockBbReflectionQuestion;
            'building-block.bb-timeline': BuildingBlockBbTimeline;
            'general.address': GeneralAddress;
            'general.link': GeneralLink;
            'general.string-array': GeneralStringArray;
            'general.user-generated-content': GeneralUserGeneratedContent;
            'protopractic.protopractic-base': ProtopracticProtopracticBase;
        }
    }
}
