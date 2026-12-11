// Without these the app still starts, then fails per request with errors that hide the cause:
// an empty SECRET crash-loops every session, an empty STRAPI_API_TOKEN shows up as "wrong
// password" on login and as an error page on signup.
const REQUIRED_ENV: Record<string, string> = {
    SECRET: 'Generate one with `openssl rand -base64 32`.',
    STRAPI_API_TOKEN:
        'Locally, `make token` in the repository root sets it up. Otherwise create an API token in the Strapi admin panel.'
};

// Runs when the server starts, not during `next build`: an image can be built without secrets.
export function register() {
    const missing = Object.keys(REQUIRED_ENV).filter((name) => !process.env[name]?.trim());
    if (missing.length === 0) return;

    const lines = missing.map((name) => `  - ${name}: ${REQUIRED_ENV[name]}`);
    throw new Error(
        [
            'Required configuration is missing. Set it in the environment (locally: code/web/.env):',
            ...lines
        ].join('\n')
    );
}
