/**
 * Small fetch wrapper for backend calls.
 * - Always sends cookies (auth uses the httpOnly AccessToken cookie).
 * - Resolves to `{ status, data }`; `data` is parsed JSON, or the raw text when the body is not JSON.
 * - Throws on non-2xx with `error.response = { status, data }`. Network failures have no `response`.
 */
const parseBody = (text) => {
    try {
        return JSON.parse(text);
    } catch (_) {
        return text;
    }
};

const request = async (method, url, body) => {
    const options = { method, credentials: 'include' };
    if (body instanceof FormData) {
        // The browser sets the multipart Content-Type, including its boundary
        options.body = body;
    } else if (body !== undefined) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(body);
    }

    const res = await fetch(url, options);
    const response = { status: res.status, data: parseBody(await res.text()) };
    if (!res.ok) {
        const error = new Error(`Request failed with status code ${res.status}`);
        error.response = response;
        throw error;
    }
    return response;
};

const http = {
    get: (url) => request('GET', url),
    post: (url, body) => request('POST', url, body),
    put: (url, body) => request('PUT', url, body),
    patch: (url, body) => request('PATCH', url, body),
    delete: (url) => request('DELETE', url),
};

export default http;
