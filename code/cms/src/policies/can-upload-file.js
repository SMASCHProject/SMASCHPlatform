'use strict';

const path = require('node:path');

// Not a direct dependency, but Strapi's upload plugin uses it for the same extension lookup.
const mimeTypes = require('mime-types');

const { mayAttachTo } = require('../features/policies/upload-ownership');
const { isAllowedContentApiType } = require('../features/uploads/upload-types');

/* Guards `POST /api/upload`.
 *
 * Uploading itself is open to every authenticated user — the frontend uploads post and post-it
 * media without a target and links it through the building block endpoints afterwards.
 *
 * What needs a check is the optional `ref`/`refId`/`field` triple: it writes the file straight
 * into that entity's media field, so without it anyone could drop an image into another school's
 * gallery or onto somebody else's profile. Only the two targets the frontend actually uses are
 * allowed, and only for the caller's own record.
 *
 * Frontend users may also only upload the types the frontend offers (see `upload-types.js`). The
 * policy sees the declared MIME type and the file name only; Strapi's `security` config in
 * `config/plugins.js` detects the real type from the content afterwards and enforces the deny list.
 */

// `files` is one formidable file or an array of them.
const uploadedFiles = (ctx) => {
    const files = ctx.request?.files?.files;
    if (!files) {
        return [];
    }
    return Array.isArray(files) ? files : [files];
};

// Declared type and the type implied by the extension must both be allowed, so a `.svg` sent as
// `image/png` is refused. Both lookups can be empty (no extension): then only the declared one counts.
const isAllowedFile = (file) => {
    const declared = file.mimetype || '';
    const fromExtension = mimeTypes.lookup(path.extname(file.originalFilename || '')) || null;

    return (
        isAllowedContentApiType(declared) &&
        (fromExtension === null || isAllowedContentApiType(fromExtension))
    );
};

module.exports = async (ctx, config, { strapi }) => {
    const user = ctx.state.user;

    if (!user) {
        return false;
    }

    // `POST /api/upload?id=<fileId>` is not an upload: the plugin controller dispatches it to
    // `replaceFile` (new binary) or `updateFileInfo` (rename, alt text) for that id, and the
    // `ref` check below never sees the target. The frontend never uses it, so refuse it outright
    // rather than working out who owns the file.
    // `ctx.request.query`, not `ctx.query`: the policy context copies only the own properties of
    // the Koa context, and `query` is a getter on its prototype -- `ctx.query` is always undefined
    // here.
    const fileId = ctx.request?.query?.id;
    if (fileId !== undefined) {
        strapi.log.warn(`can-upload-file: user ${user.id} tried to replace file ${fileId}`);
        return false;
    }

    const rejected = uploadedFiles(ctx).find((file) => !isAllowedFile(file));
    if (rejected) {
        strapi.log.warn(
            `can-upload-file: user ${user.id} tried to upload a ${rejected.mimetype} file (${rejected.originalFilename})`
        );
        return false;
    }

    // Uploads arrive as multipart, so the fields sit directly on the body, not under `data`.
    const { ref, refId } = ctx.request.body ?? {};

    if (!ref) {
        return true;
    }

    const allowed = await mayAttachTo({ user, ref, refId });

    if (!allowed) {
        strapi.log.warn(
            `can-upload-file: user ${user.id} may not attach an upload to ${ref} ${refId}`
        );
    }

    return allowed;
};
