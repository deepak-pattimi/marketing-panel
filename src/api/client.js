import { getMarketingToken, marketingAuth } from '../authService';
import { getWebCache, setWebCache, invalidateWebCachePrefix, isStrictEndpoint } from './webCache';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3017/api';

const fetchFresh = async (endpoint, options, token) => {
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const rawText = await response.text();
  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error('Server returned an invalid response instead of JSON.');
  }

  if (!response.ok) {
    if (response.status === 401 && !endpoint.endsWith('/login')) {
      marketingAuth.clearSession();
    }
    throw new Error(data?.error || 'API request failed');
  }

  return data;
};

export const apiClient = async (endpoint, options = {}) => {
  const method = String(options.method || 'GET').toUpperCase();
  const token = getMarketingToken();
  const canCache = method === 'GET' && !isStrictEndpoint(endpoint) && !options.skipCache;

  if (canCache) {
    const cached = getWebCache(endpoint);
    if (cached) {
      if (typeof navigator === 'undefined' || navigator.onLine !== false) {
        fetchFresh(endpoint, options, token)
          .then((fresh) => setWebCache(endpoint, fresh))
          .catch(() => {});
      }
      return cached.data;
    }
  }

  const data = await fetchFresh(endpoint, options, token);
  if (canCache) {
    setWebCache(endpoint, data);
  } else if (method !== 'GET') {
    const rootSegment = '/' + String(endpoint || '').replace(/^\/+/, '').split('/')[0];
    invalidateWebCachePrefix(rootSegment);
  }
  return data;
};
