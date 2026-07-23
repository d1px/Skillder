/// <reference types="vite/client" />

/**
 * Build time configuration. Without these declarations `import.meta.env.VITE_*`
 * is typed `any`, which the type aware lint rules reject.
 *
 * Both are optional: unset means "web build, same origin, 3D on".
 */
interface ImportMetaEnv {
  /**
   * Origin of the API, e.g. `https://skillder.example.com`. Leave unset on the
   * web, where the client is served by the same process as the API. Wrapper
   * builds must set it, since a relative `/api` cannot resolve from
   * `capacitor://` or `file://`.
   */
  readonly VITE_API_URL?: string;
  /** `'false'` drops the Spline 3D scene from the build. See vite.config.ts. */
  readonly VITE_ENABLE_SPLINE?: string;
  /** Dev only: where the Vite dev server proxies /api. */
  readonly VITE_PROXY_TARGET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
