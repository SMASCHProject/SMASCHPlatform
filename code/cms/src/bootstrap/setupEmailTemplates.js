'use strict';

const fs = require('fs');
const path = require('path');

const TEMPLATE_DIR = path.join(__dirname, '..', '..', 'docs', 'templates');

// A template still carrying one of these Strapi stock phrases is an untouched default and may be
// replaced. Anything else — an admin edit, or an already-seeded SMASCH template — is left alone,
// which also makes this seed idempotent across reboots.
const STRAPI_DEFAULT_MARKER = {
    reset_password: 'lost your password',
    email_confirmation: 'Thank you for registering'
};

const SUBJECT = {
    reset_password: 'Passwort zurücksetzen / Reset password',
    email_confirmation: 'E-Mail-Adresse bestätigen / Confirm e-mail address'
};

// The confirmation mail links to the frontend, not the Strapi API. FRONTEND_BASE_URL is NOT a
// Strapi template variable, so it cannot stay as a placeholder — it would throw at send time. It is
// baked in here from the env; the other placeholders (CODE, USER.email, URL, TOKEN) stay intact and
// are resolved by Strapi when the mail is sent.
const FRONTEND_PLACEHOLDER = /<%=\s*FRONTEND_BASE_URL\s*%>/g;
// Drops the leading "replace FRONTEND_BASE_URL before using this" note from the template file.
const LEADING_HTML_COMMENT = /^\s*<!--[\s\S]*?-->\s*/;

const readTemplate = (fileName) => fs.readFileSync(path.join(TEMPLATE_DIR, fileName), 'utf8');

const isDefault = (template, marker) => (template?.options?.message || '').includes(marker);

module.exports = {
    /**
     * Seeds the users-permissions email templates (confirmation + reset password) with the SMASCH
     * versions from docs/templates/. Only templates that still hold Strapi's defaults are replaced,
     * so admin-panel customizations are never overwritten. Failures are logged and swallowed so a
     * missing template file can never crash-loop the server.
     *
     * The confirmation template needs FRONTEND_BASE_URL; without it that one template is left on the
     * Strapi default rather than written with a broken link.
     */
    async setupEmailTemplates({ strapi }) {
        try {
            const store = strapi.store({
                type: 'plugin',
                name: 'users-permissions',
                key: 'email'
            });
            const email = await store.get({});

            if (!email?.reset_password || !email?.email_confirmation) {
                // Strapi populates this on plugin bootstrap, so it is normally present. Bail rather
                // than guess the structure.
                strapi.log.warn(
                    'users-permissions email store not initialised; skipping email template seed'
                );
                return;
            }

            let changed = false;

            if (isDefault(email.reset_password, STRAPI_DEFAULT_MARKER.reset_password)) {
                email.reset_password.options.message = readTemplate('reset-password-template.txt');
                email.reset_password.options.object = SUBJECT.reset_password;
                changed = true;
                strapi.log.info('Seeded SMASCH reset-password email template');
            }

            if (isDefault(email.email_confirmation, STRAPI_DEFAULT_MARKER.email_confirmation)) {
                const frontendBaseUrl = (process.env.FRONTEND_BASE_URL || '').replace(/\/+$/, '');
                if (!frontendBaseUrl) {
                    strapi.log.warn(
                        'FRONTEND_BASE_URL is not set; leaving the confirmation email template on the Strapi default to avoid shipping a broken link'
                    );
                } else {
                    email.email_confirmation.options.message = readTemplate(
                        'email-confirmation-template.txt'
                    )
                        .replace(LEADING_HTML_COMMENT, '')
                        .replace(FRONTEND_PLACEHOLDER, frontendBaseUrl);
                    email.email_confirmation.options.object = SUBJECT.email_confirmation;
                    changed = true;
                    strapi.log.info('Seeded SMASCH email-confirmation template');
                }
            }

            if (changed) {
                await store.set({ value: email });
            }
        } catch (err) {
            strapi.log.error({ err }, 'email template seed failed (server start continues)');
        }
    }
};
