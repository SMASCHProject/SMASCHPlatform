import { requestToCMS } from './requestToCMS';

/*
Covers the error path of the shared fetch wrapper. It used to read `(await response.json()).error`
and then `error.message` unguarded: a response that is not JSON, or whose body carries no `error`
field, threw an uncaught TypeError right here and took the status information with it. Every
building block action funnels its failures through this function, so the throw surfaced as a
generic message instead of the actual status.
*/

const URL = 'http://cms.test/api/building-block/add-post';

type ResponseStub = {
    ok: boolean;
    status: number;
    json: () => Promise<unknown>;
};

const respondWith = (stub: ResponseStub) => {
    global.fetch = jest.fn().mockResolvedValue({
        statusText: 'Stubbed',
        url: URL,
        ...stub
    }) as unknown as typeof fetch;
};

const request = (method: 'GET' | 'POST' | 'DELETE' = 'POST') =>
    requestToCMS<{ id: number }>({ url: URL, method, accessToken: 'token' });

afterEach(() => {
    jest.restoreAllMocks();
});

describe('requestToCMS', () => {
    describe('success', () => {
        it('wraps a plain body as data', async () => {
            respondWith({ ok: true, status: 200, json: () => Promise.resolve({ id: 7 }) });

            await expect(request()).resolves.toEqual({ data: { id: 7 } });
        });

        it('passes a body that already is a Strapi response through', async () => {
            const wrapped = { data: { id: 7 }, meta: {} };
            respondWith({ ok: true, status: 200, json: () => Promise.resolve(wrapped) });

            await expect(request()).resolves.toEqual(wrapped);
        });

        it('treats a 204 on DELETE as bodiless', async () => {
            respondWith({
                ok: true,
                status: 204,
                json: () => Promise.reject(new Error('no body to parse'))
            });

            await expect(request('DELETE')).resolves.toEqual({ data: null });
        });

        // users-permissions answers a GET for an unknown user id with 204 instead of 404. Parsing
        // the empty body used to turn that into an error, so a missing record read as a failure
        // instead of data: null.
        it('treats a 204 on GET as bodiless data, not as an error', async () => {
            respondWith({
                ok: true,
                status: 204,
                json: () => Promise.reject(new Error('no body to parse'))
            });

            await expect(request('GET')).resolves.toEqual({ data: null });
        });
    });

    // A 2xx that is not a 204 promises a body. Without a parseable one (an HTML proxy page, or an
    // empty body) there is nothing to hand on, and data: null would read as "not found" further up.
    it('answers a success status with an unparseable body with an error', async () => {
        respondWith({
            ok: true,
            status: 200,
            json: () => Promise.reject(new SyntaxError('Unexpected token < in JSON'))
        });

        const { data, error } = await request('GET');

        expect(data).toBeNull();
        expect(error?.status).toBe(200);
        expect(error?.message).toContain('Parsing response body');
    });

    describe('failure', () => {
        it('takes details from a Strapi error body', async () => {
            respondWith({
                ok: false,
                status: 404,
                json: () =>
                    Promise.resolve({
                        data: null,
                        error: { status: 404, name: 'NotFoundError', message: 'NO_BLOCK_WITH_ID_5' }
                    })
            });

            const { data, error } = await request();

            expect(data).toBeNull();
            expect(error?.status).toBe(404);
            expect(error?.details).toBe('NO_BLOCK_WITH_ID_5');
        });

        // Used to throw: `error` was undefined and `error.message` blew up.
        it('survives an error body without an error field', async () => {
            respondWith({ ok: false, status: 500, json: () => Promise.resolve({ oops: true }) });

            const { error } = await request();

            expect(error?.status).toBe(500);
            expect(error?.details).toBeUndefined();
        });

        // Used to throw: response.json() rejected on an HTML or empty body.
        it('survives a body that is not JSON at all', async () => {
            respondWith({
                ok: false,
                status: 502,
                json: () => Promise.reject(new SyntaxError('Unexpected token < in JSON'))
            });

            const { error } = await request();

            expect(error?.status).toBe(502);
            expect(error?.name).toBe('RequestFailedError');
            expect(error?.details).toBeUndefined();
        });

        // fetch itself rejects when the CMS is unreachable (ECONNREFUSED, DNS, TLS). That must
        // arrive as an error like any other failure instead of escaping to the caller.
        it('answers a network failure with an error instead of throwing', async () => {
            global.fetch = jest
                .fn()
                .mockRejectedValue(
                    new TypeError('fetch failed', { cause: new Error('ECONNREFUSED') })
                ) as unknown as typeof fetch;

            const { data, error } = await request('GET');

            expect(data).toBeNull();
            expect(error?.name).toBe('NetworkError');
            // 0 like a browser Response after a network error -- never 404, so it cannot read as
            // "not found" further up.
            expect(error?.status).toBe(0);
            expect(error?.message).toContain('fetch failed');
        });

        it('keeps the status readable for the caller on every failure', async () => {
            for (const status of [400, 404, 409, 500]) {
                respondWith({ ok: false, status, json: () => Promise.resolve({}) });

                const { error } = await request();
                expect(error?.status).toBe(status);
            }
        });
    });
});
