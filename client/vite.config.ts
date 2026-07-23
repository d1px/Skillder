import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

/**
 * The Spline 3D scene is web only. Its runtime plus physics engine is roughly
 * 4MB and the scene itself streams from an external CDN, so it is dead weight
 * (and never renders) inside an offline Capacitor/Electron wrapper.
 *
 * Wrapper builds run with `VITE_ENABLE_SPLINE=false`, which aliases the package
 * to a stub so the chunks are never even emitted. `SplineScene` reads the same
 * flag and renders its poster instead.
 */
const splineEnabled = process.env.VITE_ENABLE_SPLINE !== 'false';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      ...(splineEnabled
        ? {}
        : {
            '@splinetool/react-spline': path.resolve(
              import.meta.dirname,
              './src/lib/spline-disabled.tsx',
            ),
          }),
    },
  },
  server: {
    port: 5173,
    // Same-origin /api calls in dev — no CORS in the browser, and the
    // refresh-token cookie will behave exactly like production.
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET ?? 'http://localhost:4000',
        changeOrigin: true,
      },
      // Local-disk avatars in dev
      '/uploads': {
        target: process.env.VITE_PROXY_TARGET ?? 'http://localhost:4000',
        changeOrigin: true,
      },
      // Socket.io realtime — ws:true upgrades the WebSocket handshake.
      '/socket.io': {
        target: process.env.VITE_PROXY_TARGET ?? 'http://localhost:4000',
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
