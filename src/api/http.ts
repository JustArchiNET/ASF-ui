import axios, { type AxiosResponse } from 'axios';
import type { ApiResponse } from './types';
import { basePath } from '@/utils/basePath';
import * as storage from '@/utils/storage';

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

const http = axios.create({ baseURL: `${basePath}api` });

let queryPassword: string | null = null;

function isHeaderSafePassword(password: string) {
  return password === password.trim() && /^[\x20-\x7E]+$/.test(password);
}

/** Sets the IPC password for all following requests. Passwords that are not safe in a header are sent in the query instead. */
export function authenticate(password: string | null) {
  const headerSafe = !!password && isHeaderSafePassword(password);
  queryPassword = headerSafe ? null : password;

  if (headerSafe) http.defaults.headers.common.Authentication = password;
  else delete http.defaults.headers.common.Authentication;
}

// The selected language first, followed by the languages of the browser. They also matter on their own, as ASF may know
// languages this interface does not. The weight of each language drops by 0.1 until it reaches 0.1.
function getAcceptedLanguages() {
  const languages = new Set([storage.get<string>('locale'), ...window.navigator.languages].filter(language => !!language));
  return [...languages].map((language, index) => (index === 0 ? language : `${language};q=0.${Math.max(1, 10 - index)}`)).join(',');
}

http.interceptors.request.use((config) => {
  config.headers['Accept-Language'] = getAcceptedLanguages();
  if (queryPassword) config.params = { ...config.params, password: queryPassword };
  return config;
});

function getData<T>({ status, data }: AxiosResponse<ApiResponse<T>>) {
  if (status === 400 && data?.Message) throw new ApiError(data.Message, status);
  if (status !== 200) throw new ApiError(`HTTP Error ${status}`, status, data?.Result);
  if (data && !data.Success) throw new ApiError(data.Message, undefined, data.Result);
  return data;
}

async function request<T>(method: 'get' | 'post' | 'delete', url: string, options: { params?: object; data?: unknown } = {}) {
  try {
    return getData<T>(await http.request({ method, url, ...options }));
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) return getData<T>(error.response);
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof Error ? error.message : String(error));
  }
}

export const get = async <T>(url: string, params?: object) => (await request<T>('get', url, { params })).Result;
export const post = async <T = unknown>(url: string, data?: unknown) => (await request<T>('post', url, { data })).Result;
export const del = async <T = unknown>(url: string) => (await request<T>('delete', url)).Result;

/** For endpoints that report their outcome in "Message" instead of "Result". */
export const postForMessage = async (url: string, data?: unknown) => (await request('post', url, { data })).Message;
