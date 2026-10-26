const fs = require('fs');
const path = require('path');

const { API_TOKEN_STRATEGY } = require('../../support/authStrategies');

/*
An API-token request reaches a policy without `ctx.state.user`. A full-access token skips the role
permissions entirely, so the policies are what stands between a leaked token and every write:
each one has to deny it. Discovered from the file system, so a new policy is covered as well.
*/

const SRC = path.join(__dirname, '../../../src');

const policyFilesIn = (dir) =>
    // Directories under src/, not input.
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    fs.existsSync(dir) ? fs.readdirSync(dir).filter((file) => file.endsWith('.js')) : [];

const POLICIES = [
    ...policyFilesIn(path.join(SRC, 'policies')).map((file) => [
        `global::${path.basename(file, '.js')}`,
        path.join(SRC, 'policies', file)
    ]),

    ...fs
        .readdirSync(path.join(SRC, 'api'))
        .flatMap((api) =>
            policyFilesIn(path.join(SRC, 'api', api, 'policies')).map((file) => [
                `api::${api}.${path.basename(file, '.js')}`,
                path.join(SRC, 'api', api, 'policies', file)
            ])
        )
];

const apiTokenCtx = () => ({
    state: { auth: { strategy: { name: API_TOKEN_STRATEGY } } },
    params: { id: '1' },
    request: { body: {} }
});

// No database: a policy that looks anything up before checking the user fails here as well.
const strapi = { log: { warn: jest.fn(), error: jest.fn() } };

describe('every policy denies an API-token request', () => {
    // Guards against an empty discovery passing vacuously.
    it('finds the policies', () => {
        expect(POLICIES.map(([name]) => name)).toContain('global::can-upload-file');
    });

    it.each(POLICIES)('%s', async (_, file) => {
        // eslint-disable-next-line security/detect-non-literal-require
        const policy = require(file);

        await expect(Promise.resolve(policy(apiTokenCtx(), {}, { strapi }))).resolves.toBe(false);
    });
});
