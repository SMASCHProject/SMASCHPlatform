import type { Schema, Struct } from '@strapi/strapi';

export interface AdminApiToken extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_api_tokens';
    info: {
        description: '';
        displayName: 'Api Token';
        name: 'Api Token';
        pluralName: 'api-tokens';
        singularName: 'api-token';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        accessKey: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        adminPermissions: Schema.Attribute.Relation<'oneToMany', 'admin::permission'>;
        adminUserOwner: Schema.Attribute.Relation<'manyToOne', 'admin::user'>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        description: Schema.Attribute.String &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }> &
            Schema.Attribute.DefaultTo<''>;
        encryptedKey: Schema.Attribute.Text &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        expiresAt: Schema.Attribute.DateTime;
        kind: Schema.Attribute.Enumeration<['content-api', 'admin']> &
            Schema.Attribute.Required &
            Schema.Attribute.DefaultTo<'content-api'>;
        lastUsedAt: Schema.Attribute.DateTime;
        lifespan: Schema.Attribute.BigInteger;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'admin::api-token'> &
            Schema.Attribute.Private;
        name: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Unique &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        permissions: Schema.Attribute.Relation<'oneToMany', 'admin::api-token-permission'>;
        publishedAt: Schema.Attribute.DateTime;
        type: Schema.Attribute.Enumeration<['read-only', 'full-access', 'custom']> &
            Schema.Attribute.DefaultTo<'read-only'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface AdminApiTokenPermission extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_api_token_permissions';
    info: {
        description: '';
        displayName: 'API Token Permission';
        name: 'API Token Permission';
        pluralName: 'api-token-permissions';
        singularName: 'api-token-permission';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        action: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'admin::api-token-permission'> &
            Schema.Attribute.Private;
        publishedAt: Schema.Attribute.DateTime;
        token: Schema.Attribute.Relation<'manyToOne', 'admin::api-token'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface AdminPermission extends Struct.CollectionTypeSchema {
    collectionName: 'admin_permissions';
    info: {
        description: '';
        displayName: 'Permission';
        name: 'Permission';
        pluralName: 'permissions';
        singularName: 'permission';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        action: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        actionParameters: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<{}>;
        apiToken: Schema.Attribute.Relation<'manyToOne', 'admin::api-token'>;
        conditions: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<[]>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'admin::permission'> &
            Schema.Attribute.Private;
        properties: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<{}>;
        publishedAt: Schema.Attribute.DateTime;
        role: Schema.Attribute.Relation<'manyToOne', 'admin::role'>;
        subject: Schema.Attribute.String &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface AdminRole extends Struct.CollectionTypeSchema {
    collectionName: 'admin_roles';
    info: {
        description: '';
        displayName: 'Role';
        name: 'Role';
        pluralName: 'roles';
        singularName: 'role';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        code: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Unique &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        description: Schema.Attribute.String;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'admin::role'> &
            Schema.Attribute.Private;
        name: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Unique &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        permissions: Schema.Attribute.Relation<'oneToMany', 'admin::permission'>;
        publishedAt: Schema.Attribute.DateTime;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        users: Schema.Attribute.Relation<'manyToMany', 'admin::user'>;
    };
}

export interface AdminSession extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_sessions';
    info: {
        description: 'Session Manager storage';
        displayName: 'Session';
        name: 'Session';
        pluralName: 'sessions';
        singularName: 'session';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
        i18n: {
            localized: false;
        };
    };
    attributes: {
        absoluteExpiresAt: Schema.Attribute.DateTime & Schema.Attribute.Private;
        childId: Schema.Attribute.String & Schema.Attribute.Private;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        deviceId: Schema.Attribute.String & Schema.Attribute.Required & Schema.Attribute.Private;
        expiresAt: Schema.Attribute.DateTime & Schema.Attribute.Required & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'admin::session'> &
            Schema.Attribute.Private;
        metadata: Schema.Attribute.JSON & Schema.Attribute.Private;
        origin: Schema.Attribute.String & Schema.Attribute.Required & Schema.Attribute.Private;
        publishedAt: Schema.Attribute.DateTime;
        sessionId: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Private &
            Schema.Attribute.Unique;
        status: Schema.Attribute.String & Schema.Attribute.Private;
        type: Schema.Attribute.String & Schema.Attribute.Private;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        userId: Schema.Attribute.String & Schema.Attribute.Required & Schema.Attribute.Private;
    };
}

export interface AdminTransferToken extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_transfer_tokens';
    info: {
        description: '';
        displayName: 'Transfer Token';
        name: 'Transfer Token';
        pluralName: 'transfer-tokens';
        singularName: 'transfer-token';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        accessKey: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        description: Schema.Attribute.String &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }> &
            Schema.Attribute.DefaultTo<''>;
        expiresAt: Schema.Attribute.DateTime;
        lastUsedAt: Schema.Attribute.DateTime;
        lifespan: Schema.Attribute.BigInteger;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'admin::transfer-token'> &
            Schema.Attribute.Private;
        name: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Unique &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        permissions: Schema.Attribute.Relation<'oneToMany', 'admin::transfer-token-permission'>;
        publishedAt: Schema.Attribute.DateTime;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface AdminTransferTokenPermission extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_transfer_token_permissions';
    info: {
        description: '';
        displayName: 'Transfer Token Permission';
        name: 'Transfer Token Permission';
        pluralName: 'transfer-token-permissions';
        singularName: 'transfer-token-permission';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        action: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'admin::transfer-token-permission'> &
            Schema.Attribute.Private;
        publishedAt: Schema.Attribute.DateTime;
        token: Schema.Attribute.Relation<'manyToOne', 'admin::transfer-token'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface AdminUser extends Struct.CollectionTypeSchema {
    collectionName: 'admin_users';
    info: {
        description: '';
        displayName: 'User';
        name: 'User';
        pluralName: 'users';
        singularName: 'user';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        apiTokens: Schema.Attribute.Relation<'oneToMany', 'admin::api-token'> &
            Schema.Attribute.Private;
        blocked: Schema.Attribute.Boolean &
            Schema.Attribute.Private &
            Schema.Attribute.DefaultTo<false>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        email: Schema.Attribute.Email &
            Schema.Attribute.Required &
            Schema.Attribute.Private &
            Schema.Attribute.Unique &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 6;
            }>;
        firstname: Schema.Attribute.String &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        isActive: Schema.Attribute.Boolean &
            Schema.Attribute.Private &
            Schema.Attribute.DefaultTo<false>;
        lastname: Schema.Attribute.String &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'admin::user'> &
            Schema.Attribute.Private;
        password: Schema.Attribute.Password &
            Schema.Attribute.Private &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 6;
            }>;
        preferedLanguage: Schema.Attribute.String;
        publishedAt: Schema.Attribute.DateTime;
        registrationToken: Schema.Attribute.String & Schema.Attribute.Private;
        resetPasswordToken: Schema.Attribute.String & Schema.Attribute.Private;
        resetPasswordTokenExpiresAt: Schema.Attribute.DateTime & Schema.Attribute.Private;
        roles: Schema.Attribute.Relation<'manyToMany', 'admin::role'> & Schema.Attribute.Private;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        username: Schema.Attribute.String;
    };
}

export interface ApiContactContact extends Struct.CollectionTypeSchema {
    collectionName: 'contacts';
    info: {
        description: '';
        displayName: 'Contact';
        pluralName: 'contacts';
        singularName: 'contact';
    };
    options: {
        draftAndPublish: false;
    };
    attributes: {
        city: Schema.Attribute.String & Schema.Attribute.Required;
        country: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.DefaultTo<'Deutschland'>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        email: Schema.Attribute.Email & Schema.Attribute.Required;
        firstname: Schema.Attribute.String & Schema.Attribute.Required;
        lastname: Schema.Attribute.String & Schema.Attribute.Required;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::contact.contact'> &
            Schema.Attribute.Private;
        publishedAt: Schema.Attribute.DateTime;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        website: Schema.Attribute.String;
    };
}

export interface ApiFaqFaq extends Struct.CollectionTypeSchema {
    collectionName: 'faqs';
    info: {
        description: '';
        displayName: 'FAQ';
        pluralName: 'faqs';
        singularName: 'faq';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        i18n: {
            localized: true;
        };
    };
    attributes: {
        category: Schema.Attribute.Enumeration<['platform', 'school', 'privacy', 'analog']>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        description: Schema.Attribute.Text &
            Schema.Attribute.Required &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        locale: Schema.Attribute.String;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::faq.faq'>;
        publishedAt: Schema.Attribute.DateTime;
        title: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface ApiImprintTextImprintText extends Struct.SingleTypeSchema {
    collectionName: 'imprint_texts';
    info: {
        description: '';
        displayName: 'Imprint';
        pluralName: 'imprint-texts';
        singularName: 'imprint-text';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        i18n: {
            localized: true;
        };
    };
    attributes: {
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::imprint-text.imprint-text'>;
        publishedAt: Schema.Attribute.DateTime;
        text: Schema.Attribute.RichText &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface ApiLanguageLanguage extends Struct.CollectionTypeSchema {
    collectionName: 'languages';
    info: {
        description: '';
        displayName: 'Languages';
        pluralName: 'languages';
        singularName: 'language';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        i18n: {
            localized: true;
        };
    };
    attributes: {
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::language.language'>;
        name: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Unique &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        publishedAt: Schema.Attribute.DateTime;
        school: Schema.Attribute.Relation<'manyToOne', 'api::school.school'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface ApiPpTemplatePpTemplate extends Struct.CollectionTypeSchema {
    collectionName: 'pp_templates';
    info: {
        description: '';
        displayName: '-> PP Template';
        pluralName: 'pp-templates';
        singularName: 'pp-template';
    };
    options: {
        draftAndPublish: true;
    };
    pluginOptions: {
        i18n: {
            localized: true;
        };
    };
    attributes: {
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        identifier: Schema.Attribute.String &
            Schema.Attribute.Unique &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: false;
                };
            }>;
        locale: Schema.Attribute.String;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::pp-template.pp-template'>;
        name: Schema.Attribute.String &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        protopractics: Schema.Attribute.Relation<'oneToMany', 'api::protopractic.protopractic'>;
        publishedAt: Schema.Attribute.DateTime;
        tabs: Schema.Attribute.Relation<'oneToMany', 'api::tab.tab'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface ApiPrivacyTextPrivacyText extends Struct.SingleTypeSchema {
    collectionName: 'privacy_texts';
    info: {
        description: '';
        displayName: 'Privacy';
        pluralName: 'privacy-texts';
        singularName: 'privacy-text';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        i18n: {
            localized: true;
        };
    };
    attributes: {
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::privacy-text.privacy-text'>;
        publishedAt: Schema.Attribute.DateTime;
        text: Schema.Attribute.RichText &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface ApiProtopracticProtopractic extends Struct.CollectionTypeSchema {
    collectionName: 'protopractics';
    info: {
        description: '';
        displayName: 'Protopractice';
        pluralName: 'protopractics';
        singularName: 'protopractic';
    };
    options: {
        draftAndPublish: false;
    };
    attributes: {
        base: Schema.Attribute.Component<'protopractic.protopractic-base', false>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        isFinished: Schema.Attribute.Boolean &
            Schema.Attribute.Required &
            Schema.Attribute.DefaultTo<false>;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::protopractic.protopractic'> &
            Schema.Attribute.Private;
        publishedAt: Schema.Attribute.DateTime;
        tabs: Schema.Attribute.Relation<'oneToMany', 'api::tab.tab'>;
        template: Schema.Attribute.Relation<'manyToOne', 'api::pp-template.pp-template'> &
            Schema.Attribute.Required;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface ApiSchoolSchool extends Struct.CollectionTypeSchema {
    collectionName: 'schools';
    info: {
        description: '';
        displayName: 'School';
        pluralName: 'schools';
        singularName: 'school';
    };
    options: {
        draftAndPublish: false;
    };
    attributes: {
        city: Schema.Attribute.String & Schema.Attribute.Required;
        country: Schema.Attribute.String & Schema.Attribute.Required;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        galleryImages: Schema.Attribute.Media<'images', true>;
        interests: Schema.Attribute.Component<'general.user-generated-content', false>;
        interestsMedia: Schema.Attribute.Media<'images' | 'videos'>;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::school.school'> &
            Schema.Attribute.Private;
        members: Schema.Attribute.Relation<'oneToMany', 'plugin::users-permissions.user'>;
        motivation: Schema.Attribute.Component<'general.user-generated-content', false>;
        motivationMedia: Schema.Attribute.Media<'images' | 'videos'>;
        name: Schema.Attribute.String & Schema.Attribute.Required & Schema.Attribute.Unique;
        profileVisibility: Schema.Attribute.Enumeration<
            ['school', 'school_and_tandem', 'everybody']
        > &
            Schema.Attribute.Required &
            Schema.Attribute.DefaultTo<'school_and_tandem'>;
        publishedAt: Schema.Attribute.DateTime;
        pupilCount: Schema.Attribute.Enumeration<
            [
                'p_1-50',
                'p_50-100',
                'p_100-200',
                'p_200-300',
                'p_300-400',
                'p_400-500',
                'p_500-800',
                'p_800-1000',
                'p_1000-1500',
                'p_1500-2000',
                'p_2000-2500',
                'p_2500-3000',
                'p_3000-3500',
                'p_3500-5000',
                'p_5000+'
            ]
        >;
        pupilMaxAge: Schema.Attribute.Integer &
            Schema.Attribute.SetMinMax<
                {
                    max: 31;
                    min: 10;
                },
                number
            >;
        pupilMinAge: Schema.Attribute.Integer &
            Schema.Attribute.SetMinMax<
                {
                    max: 31;
                    min: 3;
                },
                number
            >;
        spokenLanguages: Schema.Attribute.Relation<'oneToMany', 'api::language.language'>;
        tandemSchools: Schema.Attribute.Relation<'oneToMany', 'api::school.school'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        vision: Schema.Attribute.Component<'general.user-generated-content', false>;
        visionMedia: Schema.Attribute.Media<'images' | 'videos'>;
        website: Schema.Attribute.String;
    };
}

export interface ApiSubjectSubject extends Struct.CollectionTypeSchema {
    collectionName: 'subjects';
    info: {
        description: '';
        displayName: 'Subject';
        pluralName: 'subjects';
        singularName: 'subject';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        i18n: {
            localized: true;
        };
    };
    attributes: {
        category: Schema.Attribute.Enumeration<
            [
                'languages',
                'natural_sciences',
                'society_politics',
                'art',
                'sports_health',
                'combined'
            ]
        > &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::subject.subject'>;
        name: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Unique &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        publishedAt: Schema.Attribute.DateTime;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface ApiTabTab extends Struct.CollectionTypeSchema {
    collectionName: 'tabs';
    info: {
        description: '';
        displayName: '-> Tab';
        pluralName: 'tabs';
        singularName: 'tab';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        i18n: {
            localized: true;
        };
    };
    attributes: {
        content: Schema.Attribute.DynamicZone<
            [
                'building-block.bb-reflection-question',
                'building-block.bb-post-it-board',
                'building-block.bb-post-board',
                'building-block.bb-meeting',
                'building-block.bb-media',
                'building-block.bb-markdown',
                'building-block.bb-h5-p',
                'building-block.bb-document-download',
                'building-block.bb-accordion',
                'building-block.bb-timeline',
                'building-block.bb-360-video'
            ]
        > &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        identifier: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Unique &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        isTeachersOnly: Schema.Attribute.Boolean &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }> &
            Schema.Attribute.DefaultTo<false>;
        locale: Schema.Attribute.String;
        localizations: Schema.Attribute.Relation<'oneToMany', 'api::tab.tab'>;
        publishedAt: Schema.Attribute.DateTime;
        subtabs: Schema.Attribute.Relation<'oneToMany', 'api::tab.tab'>;
        subtabsTitle: Schema.Attribute.String &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        tabLabel: Schema.Attribute.String &
            Schema.Attribute.SetPluginOptions<{
                i18n: {
                    localized: true;
                };
            }>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface PluginContentReleasesRelease extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_releases';
    info: {
        displayName: 'Release';
        pluralName: 'releases';
        singularName: 'release';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        actions: Schema.Attribute.Relation<'oneToMany', 'plugin::content-releases.release-action'>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'plugin::content-releases.release'> &
            Schema.Attribute.Private;
        name: Schema.Attribute.String & Schema.Attribute.Required;
        publishedAt: Schema.Attribute.DateTime;
        releasedAt: Schema.Attribute.DateTime;
        scheduledAt: Schema.Attribute.DateTime;
        status: Schema.Attribute.Enumeration<['ready', 'blocked', 'failed', 'done', 'empty']> &
            Schema.Attribute.Required;
        timezone: Schema.Attribute.String;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface PluginContentReleasesReleaseAction extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_release_actions';
    info: {
        displayName: 'Release Action';
        pluralName: 'release-actions';
        singularName: 'release-action';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        contentType: Schema.Attribute.String & Schema.Attribute.Required;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        entryDocumentId: Schema.Attribute.String;
        isEntryValid: Schema.Attribute.Boolean;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<
            'oneToMany',
            'plugin::content-releases.release-action'
        > &
            Schema.Attribute.Private;
        publishedAt: Schema.Attribute.DateTime;
        release: Schema.Attribute.Relation<'manyToOne', 'plugin::content-releases.release'>;
        type: Schema.Attribute.Enumeration<['publish', 'unpublish']> & Schema.Attribute.Required;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface PluginI18NLocale extends Struct.CollectionTypeSchema {
    collectionName: 'i18n_locale';
    info: {
        collectionName: 'locales';
        description: '';
        displayName: 'Locale';
        pluralName: 'locales';
        singularName: 'locale';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        code: Schema.Attribute.String & Schema.Attribute.Unique;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'plugin::i18n.locale'> &
            Schema.Attribute.Private;
        name: Schema.Attribute.String &
            Schema.Attribute.SetMinMax<
                {
                    max: 50;
                    min: 1;
                },
                number
            >;
        publishedAt: Schema.Attribute.DateTime;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface PluginReviewWorkflowsWorkflow extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_workflows';
    info: {
        description: '';
        displayName: 'Workflow';
        name: 'Workflow';
        pluralName: 'workflows';
        singularName: 'workflow';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        contentTypes: Schema.Attribute.JSON &
            Schema.Attribute.Required &
            Schema.Attribute.DefaultTo<'[]'>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'plugin::review-workflows.workflow'> &
            Schema.Attribute.Private;
        name: Schema.Attribute.String & Schema.Attribute.Required & Schema.Attribute.Unique;
        publishedAt: Schema.Attribute.DateTime;
        stageRequiredToPublish: Schema.Attribute.Relation<
            'oneToOne',
            'plugin::review-workflows.workflow-stage'
        >;
        stages: Schema.Attribute.Relation<'oneToMany', 'plugin::review-workflows.workflow-stage'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface PluginReviewWorkflowsWorkflowStage extends Struct.CollectionTypeSchema {
    collectionName: 'strapi_workflows_stages';
    info: {
        description: '';
        displayName: 'Stages';
        name: 'Workflow Stage';
        pluralName: 'workflow-stages';
        singularName: 'workflow-stage';
    };
    options: {
        draftAndPublish: false;
        version: '1.1.0';
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        color: Schema.Attribute.String & Schema.Attribute.DefaultTo<'#4945FF'>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<
            'oneToMany',
            'plugin::review-workflows.workflow-stage'
        > &
            Schema.Attribute.Private;
        name: Schema.Attribute.String;
        permissions: Schema.Attribute.Relation<'manyToMany', 'admin::permission'>;
        publishedAt: Schema.Attribute.DateTime;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        workflow: Schema.Attribute.Relation<'manyToOne', 'plugin::review-workflows.workflow'>;
    };
}

export interface PluginUploadFile extends Struct.CollectionTypeSchema {
    collectionName: 'files';
    info: {
        description: '';
        displayName: 'File';
        pluralName: 'files';
        singularName: 'file';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        alternativeText: Schema.Attribute.String;
        caption: Schema.Attribute.String;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        ext: Schema.Attribute.String;
        folder: Schema.Attribute.Relation<'manyToOne', 'plugin::upload.folder'> &
            Schema.Attribute.Private;
        folderPath: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Private &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        formats: Schema.Attribute.JSON;
        hash: Schema.Attribute.String & Schema.Attribute.Required;
        height: Schema.Attribute.Integer;
        is360: Schema.Attribute.Boolean &
            Schema.Attribute.Configurable &
            Schema.Attribute.DefaultTo<false>;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'plugin::upload.file'> &
            Schema.Attribute.Private;
        mime: Schema.Attribute.String & Schema.Attribute.Required;
        name: Schema.Attribute.String & Schema.Attribute.Required;
        previewUrl: Schema.Attribute.String;
        provider: Schema.Attribute.String & Schema.Attribute.Required;
        provider_metadata: Schema.Attribute.JSON;
        publishedAt: Schema.Attribute.DateTime;
        related: Schema.Attribute.Relation<'morphToMany'>;
        size: Schema.Attribute.Decimal & Schema.Attribute.Required;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        url: Schema.Attribute.String & Schema.Attribute.Required;
        width: Schema.Attribute.Integer;
    };
}

export interface PluginUploadFolder extends Struct.CollectionTypeSchema {
    collectionName: 'upload_folders';
    info: {
        displayName: 'Folder';
        pluralName: 'folders';
        singularName: 'folder';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        children: Schema.Attribute.Relation<'oneToMany', 'plugin::upload.folder'>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        files: Schema.Attribute.Relation<'oneToMany', 'plugin::upload.file'>;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'plugin::upload.folder'> &
            Schema.Attribute.Private;
        name: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        parent: Schema.Attribute.Relation<'manyToOne', 'plugin::upload.folder'>;
        path: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 1;
            }>;
        pathId: Schema.Attribute.Integer & Schema.Attribute.Required & Schema.Attribute.Unique;
        publishedAt: Schema.Attribute.DateTime;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface PluginUsersPermissionsPermission extends Struct.CollectionTypeSchema {
    collectionName: 'up_permissions';
    info: {
        description: '';
        displayName: 'Permission';
        name: 'permission';
        pluralName: 'permissions';
        singularName: 'permission';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        action: Schema.Attribute.String & Schema.Attribute.Required;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<
            'oneToMany',
            'plugin::users-permissions.permission'
        > &
            Schema.Attribute.Private;
        publishedAt: Schema.Attribute.DateTime;
        role: Schema.Attribute.Relation<'manyToOne', 'plugin::users-permissions.role'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
    };
}

export interface PluginUsersPermissionsRole extends Struct.CollectionTypeSchema {
    collectionName: 'up_roles';
    info: {
        description: '';
        displayName: 'Role';
        name: 'role';
        pluralName: 'roles';
        singularName: 'role';
    };
    options: {
        draftAndPublish: false;
    };
    pluginOptions: {
        'content-manager': {
            visible: false;
        };
        'content-type-builder': {
            visible: false;
        };
    };
    attributes: {
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        description: Schema.Attribute.String;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'plugin::users-permissions.role'> &
            Schema.Attribute.Private;
        name: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 3;
            }>;
        permissions: Schema.Attribute.Relation<'oneToMany', 'plugin::users-permissions.permission'>;
        publishedAt: Schema.Attribute.DateTime;
        type: Schema.Attribute.String & Schema.Attribute.Unique;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        users: Schema.Attribute.Relation<'oneToMany', 'plugin::users-permissions.user'>;
    };
}

export interface PluginUsersPermissionsUser extends Struct.CollectionTypeSchema {
    collectionName: 'up_users';
    info: {
        description: '';
        displayName: 'User';
        name: 'user';
        pluralName: 'users';
        singularName: 'user';
    };
    options: {
        draftAndPublish: false;
    };
    attributes: {
        accountType: Schema.Attribute.Enumeration<['teacher', 'pupils_group', 'admin']> &
            Schema.Attribute.Required &
            Schema.Attribute.DefaultTo<'teacher'>;
        additionalRole: Schema.Attribute.Component<'general.user-generated-content', false>;
        allowedToContact: Schema.Attribute.Enumeration<
            ['nobody', 'school', 'school_and_tandem', 'everybody']
        > &
            Schema.Attribute.DefaultTo<'school'>;
        blocked: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        confirmationToken: Schema.Attribute.String & Schema.Attribute.Private;
        confirmed: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
        createdAt: Schema.Attribute.DateTime;
        createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        email: Schema.Attribute.Email &
            Schema.Attribute.Required &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 6;
            }>;
        firstname: Schema.Attribute.String;
        hasSeenWelcome: Schema.Attribute.Boolean &
            Schema.Attribute.Required &
            Schema.Attribute.DefaultTo<false>;
        interests: Schema.Attribute.Component<'general.user-generated-content', false>;
        job: Schema.Attribute.Component<'general.user-generated-content', false>;
        lastname: Schema.Attribute.String;
        locale: Schema.Attribute.String & Schema.Attribute.Private;
        localizations: Schema.Attribute.Relation<'oneToMany', 'plugin::users-permissions.user'> &
            Schema.Attribute.Private;
        password: Schema.Attribute.Password &
            Schema.Attribute.Private &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 6;
            }>;
        profilePicture: Schema.Attribute.Media<'images'>;
        profileVisibility: Schema.Attribute.Enumeration<
            ['nobody', 'school', 'school_and_tandem', 'everybody']
        > &
            Schema.Attribute.DefaultTo<'school_and_tandem'>;
        pronouns: Schema.Attribute.Enumeration<
            ['pronouns_she', 'pronouns_he', 'pronouns_they', 'pronouns_none', 'pronouns_other']
        > &
            Schema.Attribute.DefaultTo<'pronouns_none'>;
        provider: Schema.Attribute.String;
        publishedAt: Schema.Attribute.DateTime;
        resetPasswordToken: Schema.Attribute.String & Schema.Attribute.Private;
        role: Schema.Attribute.Relation<'manyToOne', 'plugin::users-permissions.role'>;
        school: Schema.Attribute.Relation<'manyToOne', 'api::school.school'>;
        schoolEditRights: Schema.Attribute.Enumeration<['member', 'editor', 'admin']> &
            Schema.Attribute.Required &
            Schema.Attribute.DefaultTo<'member'>;
        spokenLanguages: Schema.Attribute.Relation<'oneToMany', 'api::language.language'>;
        subjects: Schema.Attribute.Relation<'oneToMany', 'api::subject.subject'>;
        updatedAt: Schema.Attribute.DateTime;
        updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> & Schema.Attribute.Private;
        username: Schema.Attribute.String &
            Schema.Attribute.Required &
            Schema.Attribute.Unique &
            Schema.Attribute.SetMinMaxLength<{
                minLength: 3;
            }>;
    };
}

declare module '@strapi/strapi' {
    export namespace Public {
        export interface ContentTypeSchemas {
            'admin::api-token': AdminApiToken;
            'admin::api-token-permission': AdminApiTokenPermission;
            'admin::permission': AdminPermission;
            'admin::role': AdminRole;
            'admin::session': AdminSession;
            'admin::transfer-token': AdminTransferToken;
            'admin::transfer-token-permission': AdminTransferTokenPermission;
            'admin::user': AdminUser;
            'api::contact.contact': ApiContactContact;
            'api::faq.faq': ApiFaqFaq;
            'api::imprint-text.imprint-text': ApiImprintTextImprintText;
            'api::language.language': ApiLanguageLanguage;
            'api::pp-template.pp-template': ApiPpTemplatePpTemplate;
            'api::privacy-text.privacy-text': ApiPrivacyTextPrivacyText;
            'api::protopractic.protopractic': ApiProtopracticProtopractic;
            'api::school.school': ApiSchoolSchool;
            'api::subject.subject': ApiSubjectSubject;
            'api::tab.tab': ApiTabTab;
            'plugin::content-releases.release': PluginContentReleasesRelease;
            'plugin::content-releases.release-action': PluginContentReleasesReleaseAction;
            'plugin::i18n.locale': PluginI18NLocale;
            'plugin::review-workflows.workflow': PluginReviewWorkflowsWorkflow;
            'plugin::review-workflows.workflow-stage': PluginReviewWorkflowsWorkflowStage;
            'plugin::upload.file': PluginUploadFile;
            'plugin::upload.folder': PluginUploadFolder;
            'plugin::users-permissions.permission': PluginUsersPermissionsPermission;
            'plugin::users-permissions.role': PluginUsersPermissionsRole;
            'plugin::users-permissions.user': PluginUsersPermissionsUser;
        }
    }
}
