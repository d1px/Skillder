/**
 * Where the API lives.
 *
 * On the web the client is served by the same process as the API, so relative
 * paths work and this is empty. Inside a wrapper (Capacitor, Electron) the app
 * is served from `capacitor://localhost` or `file://`, where a relative
 * `/api/...` resolves against the bundle rather than the server and every
 * request fails. Wrapper builds set `VITE_API_URL` to the deployed origin.
 *
 *   VITE_API_URL=https://skillder.example.com
 *
 * Trailing slashes are trimmed so callers can always join with a leading slash.
 */
const configured = import.meta.env.VITE_API_URL?.trim() ?? '';

export const API_ORIGIN = configured.replace(/\/+$/, '');

/** Absolute (or relative on web) URL for an API path, e.g. `/auth/refresh`. */
export const apiUrl = (path: string): string =>
  `${API_ORIGIN}/api${path.startsWith('/') ? path : `/${path}`}`;

/**
 * Absolute URL for a server-served asset. Disk-stored uploads come back as
 * `/uploads/...`, which a wrapper cannot resolve on its own. Absolute URLs
 * (Cloudinary, gravatar) are passed straight through.
 */
export const assetUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (/^(https?:)?\/\//.test(url) || url.startsWith('data:')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
};
