/**
 * Centralized Environment-Aware API Configuration for React Frontend
 */
const isLocalOrRender =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.endsWith('.onrender.com'));

const rawEnvUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export const API_BASE_URL =
  rawEnvUrl || (isLocalOrRender ? '' : 'https://godrej-blue.onrender.com');

export function apiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}
