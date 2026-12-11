import { expect, type Locator, type Page } from '@playwright/test';
import { de } from '../src/dictionaries/de';

// Single source of the screens covered by the page-level accessibility audit.
//
// Public routes ONLY. Almost all of smasch sits behind login: src/middlewares/
// withAuthorization.ts redirects every route not in its `publicPages` list to /login.
// The routes below are that public set (auth + legal pages), plus the states the auth
// screens reach through URL parameters or interaction -- each state is its own entry,
// because axe only sees what is rendered at the moment it runs.
//
// This is honestly a form-labelling, landmark and contrast check on the auth and legal
// pages — it does NOT audit the school, protopractice, tab or profile screens. Auditing
// those needs a stand-in for the CMS: its data is fetched server-side, out of reach of
// Playwright's request interception.
//
// Paths: smasch uses next-intl with the default localePrefix "always" (the middleware in
// src/middlewares/withI18n.ts sets no localePrefix). The canonical URL therefore carries
// the locale prefix — a prefix-free path like /login 307-redirects to /de/login. The
// paths below are kept prefix-free; Playwright follows the redirect and axe audits the
// redirected DOM. The audited locale is pinned to de in playwright.config.ts, which is
// why the texts below come from the de dictionary.
type AuditRoute = {
    name: string;
    path: string;
    /**
     * Visible once the screen under audit has rendered. The audit waits for it instead of a
     * load event: pages stream, and at `domcontentloaded` `main` can still be empty.
     */
    ready: (page: Page) => Locator;
    /**
     * The page fetches CMS data on the server and throws without it. In CI there is no CMS,
     * so these routes render the error page; the audit then audits that and labels it as such.
     * Every other route fails if it renders the error page.
     */
    needsCms?: boolean;
    /**
     * Drives the screen into the state under audit and waits until that state is shown.
     * Routes with a setup run with the cookie banner already accepted: it is fixed over the
     * bottom of the viewport and would intercept clicks. The plain routes audit the banner.
     */
    setup?: (page: Page) => Promise<void>;
};

const h1 = (name: string) => (page: Page) => page.getByRole('heading', { level: 1, name });

/** The `main` h1 of the error boundary (src/components/error/Error.tsx). */
const errorPageHeading = h1(de.error.title);

// Field validation only shows once the field is dirty and loses focus.
const typeInvalid = async (field: Locator, value: string) => {
    await field.fill(value);
    await field.blur();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
};

const AUDIT_ROUTES: AuditRoute[] = [
    { name: 'login', path: '/login', ready: h1(de.register_login.select_card_title) },
    {
        name: 'login-teacher',
        path: '/login?step=teacher',
        ready: h1(de.register_login.login)
    },
    {
        name: 'login-teacher-invalid-email',
        path: '/login?step=teacher',
        ready: h1(de.register_login.login),
        setup: async (page) => {
            await typeInvalid(
                page.getByRole('textbox', { name: de.register_login.input_email }),
                'no-email'
            );
            await expect(page.getByText(de.error.invalid_email)).toBeVisible();
        }
    },
    {
        // Without a CMS the login fails as "unknown"; against a real one as "credentials".
        name: 'login-teacher-failed',
        path: '/login?step=teacher',
        ready: h1(de.register_login.login),
        setup: async (page) => {
            await page
                .getByRole('textbox', { name: de.register_login.input_email })
                .fill('a11y@example.com');
            await page
                .getByRole('textbox', { name: de.general.password, exact: true })
                .fill('not-the-password');
            await page.getByRole('button', { name: de.register_login.login }).click();
            await expect(
                page
                    .getByText(de.register_login.login_failed_unknown_error)
                    .or(page.getByText(de.register_login.login_failed_credentials_error))
            ).toBeVisible();
        }
    },
    {
        name: 'login-forgot-password',
        path: '/login?step=teacher',
        ready: h1(de.register_login.login),
        setup: async (page) => {
            await page.getByRole('button', { name: de.general.forgot_password }).click();
            await expect(h1(de.general.forgot_password)(page)).toBeVisible();
        }
    },
    { name: 'login-group', path: '/login?step=group', ready: h1(de.register_login.login) },
    {
        name: 'login-email-confirmed',
        path: '/login?step=teacher&confirmed=true',
        ready: h1(de.register_login.login),
        setup: async (page) => {
            await expect(page.getByText(de.register_login.login_confirmed_hint)).toBeVisible();
        }
    },
    {
        // The signup screen has no h1 of its own; its submit button marks it as rendered.
        name: 'signup',
        path: '/signup',
        ready: (page) => page.getByRole('button', { name: de.general.register_now }),
        needsCms: true
    },
    {
        name: 'confirm',
        path: '/confirm',
        ready: h1(de.register_login.request_confirmation_subtitle)
    },
    {
        name: 'confirm-invalid-email',
        path: '/confirm',
        ready: h1(de.register_login.request_confirmation_subtitle),
        setup: async (page) => {
            await typeInvalid(
                page.getByRole('textbox', { name: de.register_login.input_email }),
                'no-email'
            );
            await expect(page.getByText(de.error.invalid_email)).toBeVisible();
        }
    },
    {
        name: 'confirm-sent',
        path: '/confirm?sent=true',
        ready: h1(de.register_login.request_confirmation_success_subtitle)
    },
    {
        name: 'confirm-code',
        path: '/confirm?code=a11y-code&email=a11y@example.com',
        ready: h1(de.register_login.confirmation_subtitle)
    },
    {
        // The code is made up, so confirming fails -- with or without a CMS.
        name: 'confirm-code-failed',
        path: '/confirm?code=a11y-code&email=a11y@example.com',
        ready: h1(de.register_login.confirmation_subtitle),
        setup: async (page) => {
            await page.getByRole('button', { name: de.general.confirm }).click();
            await expect(page.getByText(de.register_login.confirmation_error.trim())).toBeVisible();
        }
    },
    {
        name: 'reset-password',
        path: '/reset-password',
        ready: h1(de.register_login.new_pw)
    },
    {
        // Leaving the field turns the unmet password rules into their error colour.
        name: 'reset-password-weak',
        path: '/reset-password',
        ready: h1(de.register_login.new_pw),
        setup: async (page) => {
            await typeInvalid(
                page.getByRole('textbox', { name: de.register_login.new_pw, exact: true }),
                'abc'
            );
        }
    },
    {
        name: 'privacy',
        path: '/privacy',
        ready: h1(de.navigation_footer.privacy),
        needsCms: true
    },
    {
        name: 'imprint',
        path: '/imprint',
        ready: h1(de.navigation_footer.imprint),
        needsCms: true
    }
];

export { AUDIT_ROUTES, errorPageHeading };
export type { AuditRoute };
