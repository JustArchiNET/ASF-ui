import type { ApiResponse } from './types';
import { basePath } from '@/utils/basePath';
import * as storage from '@/utils/storage';

/** The message if there was no answer at all */
export const networkError = 'Network Error';

/** A failed request. The message is meant to be shown to the user. */
export class ApiError extends Error {
  override name = 'ApiError';

  constructor(
    message: string,
    /** Missing when ASF answered the request, but refused what was asked */
    readonly status?: number,
    readonly result?: unknown,
  ) {
    super(message);
  }
}

let headerPassword: string | null = null;
let queryPassword: string | null = null;

function isHeaderSafePassword(password: string) {
  return password === password.trim() && /^[\x20-\x7E]+$/.test(password);
}

/** Sets the IPC password for all following requests. Passwords that are not safe in a header are sent in the query instead. */
export function authenticate(password: string | null) {
  const headerSafe = !!password && isHeaderSafePassword(password);
  headerPassword = headerSafe ? password : null;
  queryPassword = headerSafe ? null : password;
}

// The selected language first, followed by the languages of the browser. They also matter on their own, as ASF may know
// languages this interface does not. The weight of each language drops by 0.1 until it reaches 0.1.
function getAcceptedLanguages() {
  const languages = new Set([storage.get<string>('locale'), ...window.navigator.languages].filter(language => !!language));
  return [...languages].map((language, index) => (index === 0 ? language : `${language};q=0.${Math.max(1, 10 - index)}`)).join(',');
}

type Params = Record<string, string | number | boolean | undefined>;

function getUrl(path: string, params: Params) {
  const url = new URL(`${basePath}api/${path}`, window.location.origin);
  for (const [name, value] of Object.entries({ ...params, password: queryPassword ?? undefined })) {
    if (value !== undefined) url.searchParams.set(name, String(value));
  }
  return url;
}

async function send(method: string, path: string, params: Params, data: unknown) {
  const headers = new Headers({ 'Accept-Language': getAcceptedLanguages() });
  if (headerPassword) headers.set('Authentication', headerPassword);
  if (data !== undefined) headers.set('Content-Type', 'application/json');

  try {
    return await fetch(getUrl(path, params), { method, headers, body: JSON.stringify(data) });
  } catch {
    throw new ApiError(networkError);
  }
}

async function request<T>(method: string, path: string, { params = {}, data }: { params?: Params; data?: unknown } = {}) {
  const response = await send(method, path, params, data);
  const { ok, status } = response;
  // Something between us and ASF, like a proxy, may answer with a page instead
  const answer: ApiResponse<T> | null = await response.json().catch(() => null);

  if (ok && answer?.Success) return answer;
  if (ok && answer) throw new ApiError(answer.Message, undefined, answer.Result);
  throw new ApiError((status === 400 && answer?.Message) || `HTTP Error ${status}`, status, answer?.Result);
}

export const get = async <T>(path: string, params?: Params) => (await request<T>('GET', path, { params })).Result;
export const post = async <T = unknown>(path: string, data?: unknown) => (await request<T>('POST', path, { data })).Result;
export const del = async <T = unknown>(path: string) => (await request<T>('DELETE', path)).Result;

/** For endpoints that report their outcome in "Message" instead of "Result". */
export const postForMessage = async (path: string, data?: unknown) => (await request('POST', path, { data })).Message;
