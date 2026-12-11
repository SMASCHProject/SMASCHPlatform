const { DENIED_TYPES } = require('../src/features/uploads/upload-types');

// SMTP: port 465 speaks implicit TLS; 587/25 upgrade via STARTTLS. nodemailer's `secure` has to
// match the port, so derive it — a hardcoded value breaks the other port. On a STARTTLS port,
// require the upgrade so a misconfigured server never sends mail in plaintext.
const SMTP_PORT = Number(process.env.NODEMAILER_PORT) || 587;
const SMTP_SECURE = SMTP_PORT === 465;

module.exports = {
    upload: {
        config: {
            // by default, sizeLimit is set to 200mb, if needed uncomment this line and change the value
            // sizeLimit: 250 * 1024 * 1024 // 256mb in bytes
            sizeLimit: 1024 * 1024 * 1024, // 1GB in bytes
            // Read by the upload plugin as `plugin::upload.security` (content-api and admin
            // controllers alike) and matched against the type detected from the file content.
            // Only a deny list on purpose: without `allowedTypes` everything else passes, so
            // admins can still upload documents. Uploads are served from the admin's origin, so
            // SVG/HTML/XML/JS would be stored XSS. Mirrored in smasch-fe.
            security: { deniedTypes: DENIED_TYPES }
        }
    },
    'users-permissions': {
        config: {
            register: {
                allowedFields: [
                    'username',
                    'email',
                    'pronouns',
                    'firstname',
                    'lastname',
                    'password',
                    // `accountType` is deliberately absent: the enum contains `admin`, and a
                    // self-registrant could have picked it. The schema default (`teacher`)
                    // applies; group accounts are created through `POST /group-account`.
                    'school'
                ]
            },
            jwt: {
                expiresIn: '25h' // 25 hours - one hour more than the next auth session
            }
        }
    },
    email: {
        config: {
            provider: 'nodemailer',
            providerOptions: {
                host: process.env.NODEMAILER_HOST,
                port: SMTP_PORT,
                secure: SMTP_SECURE,
                requireTLS: !SMTP_SECURE,
                auth: {
                    user: process.env.NODEMAILER_USER,
                    pass: process.env.NODEMAILER_PASSWORD
                }
            },
            settings: {
                defaultFrom: process.env.NODEMAILER_EMAIL,
                defaultReplyTo: process.env.NODEMAILER_EMAIL
            }
        }
    }
};
