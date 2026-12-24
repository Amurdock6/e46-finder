import { afterEach, expect, test, vi } from 'vitest';
import http from './http';

const mockFetch = (status, body) => {
  const fetchMock = vi.fn(async () => new Response(body, { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

test('sends cookies and parses JSON', async () => {
  const fetchMock = mockFetch(202, '[]');
  expect(await http.get('/scrape')).toEqual({ status: 202, data: [] });
  expect(fetchMock).toHaveBeenCalledWith('/scrape', { method: 'GET', credentials: 'include' });
});

test('returns plain text and empty bodies as strings', async () => {
  mockFetch(200, 'alex');
  expect((await http.get('/accountpageusername')).data).toBe('alex');
  mockFetch(200, '');
  expect((await http.delete('/delete')).data).toBe('');
});

test('sends objects as JSON', async () => {
  const fetchMock = mockFetch(200, '{}');
  await http.post('/login', { email: 'a@b.c' });
  expect(fetchMock.mock.calls[0][1]).toEqual({
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email":"a@b.c"}',
  });
});

test('leaves the multipart content type to the browser', async () => {
  const fetchMock = mockFetch(200, '{}');
  const form = new FormData();
  await http.put('/userlistings/1', form);
  expect(fetchMock.mock.calls[0][1]).toEqual({ method: 'PUT', credentials: 'include', body: form });
});

test('rejects non-2xx with the response the forms read', async () => {
  mockFetch(400, 'Invalid Email');
  await expect(http.post('/login', {})).rejects.toMatchObject({
    response: { status: 400, data: 'Invalid Email' },
  });
});

test('network failures reject without a response', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
  await expect(http.get('/auth')).rejects.not.toHaveProperty('response');
});
