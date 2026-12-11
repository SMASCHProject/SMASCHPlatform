// see https://nextjs.org/docs/app/api-reference/next-config-js for config options
const createNextIntlPlugin = require('next-intl/plugin');

// Points next-intl at the getRequestConfig setup that supplies locale and messages.
const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

const nextConfig = {
    reactStrictMode: true,
    // Without this, Next infers the workspace root from the nearest lockfile it finds walking
    // upwards and picked up an unrelated ~/package-lock.json, which skews file tracing.
    turbopack: {
        root: __dirname
    },
    experimental: {
        instantInsights: {
            validationLevel: 'warning'
        },
        serverActions: {
            // All uploads pass through Server Actions (uploadProfilePicture.ts,
            // uploadSchoolImages.ts, postit/uploadImage.ts, post/uploadFiles.ts,
            // upload360Video.ts). Next's default body limit is 1 MB,
            // which would reject anything the client validates as valid -- validateFile in
            // MAX_UPLOAD_PAYLOAD_IN_BYTES (constants.ts) is this value minus a margin for the
            // multipart overhead that counts against it here, and the CMS is configured for 1 GB
            // as well (config/plugins.js, config/middlewares.js). Keep these three in sync.
            bodySizeLimit: '1gb'
        }
    },
    webpack: (config) => {
        config.resolve.fallback = { fs: false };

        return config;
    },
    images: {
        // Next 16 blocks source images whose hostname resolves to a private IP (SSRF protection).
        // Locally the CMS sits on localhost:1339 -- the remotePatterns entry alone no longer covers
        // that. Only needed in dev mode: otherwise mapRFile.ts builds image URLs via
        // STRAPI_PRODUCTION_URL. APP_ENV, not NODE_ENV -- same switch as in the rest of the code.
        dangerouslyAllowLocalIP: process.env.APP_ENV === 'development',
        remotePatterns: [
            // Add your cms here
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '1339'
            },
            {
                protocol: 'https',
                hostname: 'cms.plattform.smasch.eu'
            },
            {
                protocol: 'https',
                hostname: 'plattform.smasch.eu'
            }
        ]
    },
    logging: {
        fetches: {
            fullUrl: true
        }
    }
};

module.exports = withNextIntl(nextConfig);
