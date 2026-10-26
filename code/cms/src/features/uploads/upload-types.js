'use strict';

// Which file types may be uploaded.
//
// Files are served from the CMS origin (`/uploads/...`), the same origin as the admin panel, so an
// SVG, HTML, XML or JS file opened in a tab runs script with the admin's session: stored XSS.
// The deny list is therefore applied to everybody, admins included.
//
// Mirrored in the frontend (smasch-fe, shared upload policy module) -- keep both in sync.

const DENIED_TYPES = [
    'image/svg+xml',
    'text/html',
    'application/xhtml+xml',
    'text/xml',
    'application/xml',
    'text/javascript',
    'application/javascript'
];

// What the frontend lets users upload (union over all its upload controls). Applied to the content
// API only; the admin panel stays unrestricted apart from the deny list (documents, spreadsheets).
const CONTENT_API_ALLOWED_TYPES = [
    'image/*',
    'video/*',
    'audio/*',
    'application/pdf',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/csv'
];

// Exact match or a trailing `/*` wildcard, case-insensitive. All the lists above need no more, and
// it avoids building regular expressions.
const matches = (mime, patterns) => {
    // Parameters such as `; charset=utf-8` do not change the type.
    const value = mime.split(';')[0].trim().toLowerCase();
    if (!value) {
        return false;
    }
    return patterns.some((pattern) => {
        const normalized = pattern.toLowerCase();
        return normalized.endsWith('/*')
            ? value.startsWith(normalized.slice(0, -1))
            : value === normalized;
    });
};

const isDeniedType = (mime) => matches(mime, DENIED_TYPES);

// The deny list wins over `image/*`.
const isAllowedContentApiType = (mime) =>
    !isDeniedType(mime) && matches(mime, CONTENT_API_ALLOWED_TYPES);

module.exports = { DENIED_TYPES, CONTENT_API_ALLOWED_TYPES, isDeniedType, isAllowedContentApiType };
