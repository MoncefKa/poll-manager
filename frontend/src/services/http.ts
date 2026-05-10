import { env } from '../config/env';
import { supabase } from '../lib/supabase';
import type { ApiErrorBody } from '../types/api';

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

const joinUrl = (base: string, path: string) => `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

const normalizeError = (body: ApiErrorBody | null, fallback: string) => {
  if (!body) return fallback;
  if (typeof body.detail === 'string') return body.detail;
  return body.message || body.error || fallback;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.auth !== false) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(joinUrl(env.apiBaseUrl, path), {
    ...options,
    headers,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(normalizeError(data as ApiErrorBody | null, `Request failed with status ${response.status}`));
  }

  return data as T;
}
