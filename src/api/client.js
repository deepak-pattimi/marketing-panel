export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3017/api';

const getOptionalToken = () => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('adminToken') || import.meta.env.VITE_ADMIN_TOKEN || null;
  } catch {
    return import.meta.env.VITE_ADMIN_TOKEN || null;
  }
};

export const apiClient = async (endpoint, options = {}) => {
  const token = getOptionalToken();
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
    throw new Error(data?.error || 'API request failed');
  }

  return data;
};
