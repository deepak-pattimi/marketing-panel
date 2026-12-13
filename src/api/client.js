import { getMarketingToken, marketingAuth } from '../authService';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3017/api';

export const apiClient = async (endpoint, options = {}) => {
  const token = getMarketingToken();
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
