export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'https://app-store-api-ochre.vercel.app/v1'
).replace(/\/$/, '').replace(/\/v1$/, '') + '/v1';

export const STORE_URL = (
  process.env.NEXT_PUBLIC_STORE_URL || 'https://app-store-taupe-two.vercel.app'
).replace(/\/$/, '');

export const CONSOLE_URL = (
  process.env.NEXT_PUBLIC_CONSOLE_URL || 'https://app-store-742z.vercel.app'
).replace(/\/$/, '');

export function getConsoleUrl(): string {
  if (process.env.NEXT_PUBLIC_CONSOLE_URL) {
    return process.env.NEXT_PUBLIC_CONSOLE_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return `http://${window.location.hostname}:3002`;
  }
  return CONSOLE_URL;
}

export const DEV_URL = (
  process.env.NEXT_PUBLIC_DEV_URL || 'https://app-store-ubpt.vercel.app'
).replace(/\/$/, '');

export const ADMIN_URL = (
  process.env.NEXT_PUBLIC_ADMIN_URL || 'https://app-store-mnlu.vercel.app'
).replace(/\/$/, '');

