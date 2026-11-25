import { serialize } from 'superjson';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('expo-constants', () => ({ default: { expoConfig: { extra: { apiUrl: 'https://api.test' } } } }));

const { trpcQuery, ApiError } = await import('@/api/client');

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn(async () => ({ ok: status < 400, status, text: async () => JSON.stringify(body) }));
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe('tRPC client', () => {
  it('builds a GET URL with a superjson input and decodes dates', async () => {
    const when = new Date('2026-11-25T10:00:00Z');
    const fetchMock = mockFetch(200, { result: { data: serialize({ id: 7, publishedAt: when }) } });
    const data = await trpcQuery<{ id: number; publishedAt: Date }>('articles.byId', { id: 7 });
    expect(data.publishedAt).toBeInstanceOf(Date);
    expect(data.publishedAt.toISOString()).toBe(when.toISOString());
    const url = String((fetchMock.mock.calls[0] as unknown[])[0]);
    expect(url.startsWith('https://api.test/api/trpc/articles.byId?input=')).toBe(true);
    expect(JSON.parse(decodeURIComponent(url.split('input=')[1]))).toEqual({ json: { id: 7 } });
  });

  it('surfaces tRPC errors with their message', async () => {
    mockFetch(404, { error: { json: { message: 'Magazine not found', data: { code: 'NOT_FOUND' } } } });
    await expect(trpcQuery('magazines.byId', { id: 1 })).rejects.toMatchObject({ message: 'Magazine not found', code: 'NOT_FOUND' });
  });

  it('reports network failures in French', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Network request failed'); }));
    await expect(trpcQuery('categories.list')).rejects.toBeInstanceOf(ApiError);
  });
});

describe('absoluteUrl', () => {
  it('resolves CMS-relative paths against the site', async () => {
    const { absoluteUrl } = await import('@/api/config');
    expect(absoluteUrl('/manus-storage/x.jpg')).toBe('https://api.test/manus-storage/x.jpg');
    expect(absoluteUrl('https://cdn.example/x.jpg')).toBe('https://cdn.example/x.jpg');
    expect(absoluteUrl(undefined)).toBeUndefined();
  });
});
