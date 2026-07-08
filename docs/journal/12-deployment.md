# 12 — Deployment: one container, one origin

> **Phase goal:** make Skillder deployable. A single production Docker image that
> serves the API, the realtime layer, and the built SPA on one port — same-origin,
> so no CORS and the refresh cookie behaves exactly as in dev — plus the config to
> ship it to a real host (Render + MongoDB Atlas) and a runbook to do it.

---

## What was built

- **Server**: production single-container serving — when `CLIENT_DIST` is set the
  Express app serves the built SPA (hashed assets + `index.html` fallback);
  `trust proxy` so `secure` cookies work behind a TLS-terminating load balancer.
- **Image**: a multi-stage `Dockerfile` (build the monorepo → ship a pruned,
  non-root runtime) and a `.dockerignore`.
- **Deploy**: a Render Blueprint (`render.yaml`) and a `docs/deployment.md`
  runbook (env, steps, health checks, seeding, trade-offs).
- **Tests**: 3 new (102 server total) covering the SPA-serving branch without a
  Docker build.

---

## Same-origin by construction

The dev setup runs two servers (Vite on 5173 proxying `/api` to 4000). In
production that split disappears: **one** Express process serves everything, and
the SPA is just more routes on it.

```ts
if (env.CLIENT_DIST) {
  const clientDist = resolve(env.CLIENT_DIST);
  app.use(express.static(clientDist, { index: false, maxAge: '1h' }));
  app.use((req, res, next) => {
    if (
      req.method !== 'GET' ||
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path.startsWith('/socket.io')
    ) {
      return next(); // API / assets / realtime pass through
    }
    res.sendFile(join(clientDist, 'index.html')); // otherwise, the SPA shell
  });
}
```

Two details earn their place:

- **`index: false` on the static mount + a manual fallback.** Static serves hashed
  assets (`/assets/index-abc.js`) directly with a long cache, but `/` and every
  deep client route (`/app/likes`, `/matches/123`) must return `index.html` so the
  client router can take over. Letting `express.static` serve `index.html` for `/`
  only would leave deep-link refreshes 404ing.
- **The fallback excludes `/api`, `/uploads`, `/socket.io`.** An unknown API route
  must stay a JSON 404 (the contract), not silently return the HTML shell — which
  would turn "endpoint typo" into a baffling "why is my fetch returning `<!doctype
html>`". The test pins exactly this: `/api/does-not-exist` is a JSON 404, not the
  SPA.

Because it's all one origin, CORS never triggers for the app itself, and the
`SameSite=Strict; Secure` refresh cookie works without any cross-site plumbing —
the same behaviour dev already emulated through the Vite proxy.

The whole block is gated on `CLIENT_DIST`, which is unset in dev and test, so
nothing changes there: Vite still serves the client, and the existing "unknown
route → 404" test still holds.

## `trust proxy`, or your secure cookies never arrive

`secure: isProd` has been on the refresh cookie since the auth phase — but a
`Secure` cookie is only sent over a connection Express believes is HTTPS. On
Render/Fly/most PaaS, TLS terminates at a load balancer and the app receives plain
HTTP with an `X-Forwarded-Proto: https` header. Without telling Express to trust
that header, `req.protocol` is `http`, the cookie is judged insecure, and login
silently fails to persist in production.

```ts
if (isProd) app.set('trust proxy', 1); // trust the first hop (the platform's LB)
```

One line, but it's the difference between "works on my machine" and "works
deployed". It's scoped to production so local HTTP dev is unaffected.

## The image: build fat, ship thin

`Dockerfile` is two stages. The **builder** installs the whole workspace from the
lockfile, runs `pnpm build` (tsup bundles the server — inlining `@skillder/shared`
— and vite builds the client), then `pnpm --filter @skillder/server deploy --prod`
to materialise a pruned, production-only server. The **runtime** stage copies just
that plus `client/dist`, runs as the built-in non-root `node` user, and starts
`node dist/server.js` with `CLIENT_DIST` pointing at the SPA.

Shipping only the pruned output keeps dev tooling (tsup, vite, vitest, eslint) out
of the running image, and the `.dockerignore` keeps host `node_modules`/`dist`/`.env`
out of the build context so the image is reproducible from source.

## Deploying without Docker on the dev machine

This machine has no Docker (it's been ephemeral-Mongo all along), so the image
can't be built or run here. Two things keep that from being a blind spot:

1. **The serving logic is unit-covered.** `tests/deployment.test.ts` points
   `CLIENT_DIST` at a throwaway dir and asserts the root, a deep route, an asset,
   and the API-404 behaviour — the actual branch the container relies on, verified
   in CI on every push.
2. **The production path was run for real, sans Docker.** `pnpm build` then
   `NODE_ENV=production CLIENT_DIST=../client/dist node dist/server.js` against the
   local Mongo: `/` and `/app/likes` returned the SPA, `/assets/index-*.js` served
   as JS, `/api/health` reported `db: connected`, `/api/nope` was a JSON 404 — the
   same container command, minus the container. The image build itself runs on the
   deploy platform / CI, where Docker exists.

---

## Commands run

```bash
pnpm typecheck && pnpm lint && pnpm format   # green
pnpm test          # 105 green (102 server + 3 client; 3 new deployment tests)
pnpm build
# production smoke test (no Docker needed):
NODE_ENV=production CLIENT_DIST=../client/dist JWT_ACCESS_SECRET=… node server/dist/server.js
```

---

## Pitfalls hit or avoided

1. **Deep-link refreshes 404ing.** Serving `index.html` only for `/` breaks
   `/matches/123` on reload. A catch-all GET fallback (excluding API/assets) fixes it.
2. **API typos returning HTML.** A blanket SPA fallback would swallow unknown
   `/api/*` routes into the HTML shell. The fallback explicitly skips `/api`,
   `/uploads`, `/socket.io`, so the JSON-404 contract holds.
3. **Secure cookies silently dropped behind a proxy.** `secure` cookies need
   `trust proxy` in production or `req.protocol` reads `http` and the cookie is
   never set. One line, easy to forget, painful to debug.
4. **Fat runtime images.** Copying the whole workspace ships tsup/vite/vitest into
   production. `pnpm deploy --prod` + a `.dockerignore` keep the runtime lean.
5. **Seeding production by accident.** `runSeed` throws when `NODE_ENV=production`,
   so a stray `pnpm seed` can't wipe a live database.

---

## Interview-style questions

**Q1. Why serve the SPA from the API server instead of a separate static host?**
Same-origin. One origin means no CORS and the `SameSite=Strict; Secure` refresh
cookie works with zero cross-site plumbing — the exact behaviour dev emulates via
the Vite proxy. It's also one thing to deploy and scale for a project this size. A
separate CDN is a valid future split; the API just wouldn't set `CLIENT_DIST`.

**Q2. How do deep links like `/matches/123` work on a hard refresh?**
Any non-API GET that isn't a real asset falls back to `index.html`, so the client
router boots and resolves the route. Hashed assets are served directly by
`express.static`; the fallback deliberately excludes `/api`, `/uploads`, and
`/socket.io`.

**Q3. Login works locally but the session doesn't persist in production — why?**
Almost certainly `trust proxy`. Behind a TLS-terminating load balancer the app
sees HTTP, so a `Secure` cookie is judged unsafe and dropped. `app.set('trust
proxy', 1)` makes Express honour `X-Forwarded-Proto` so the cookie is set.

**Q4. Why a multi-stage Docker build?**
To build with the full toolchain but ship without it. The builder compiles the
server and client; the runtime carries only the pruned production server, the SPA,
and prod dependencies — a smaller, non-root image with less attack surface.

**Q5. You can't build the image locally — how is it verified?**
The serving branch has unit tests (`CLIENT_DIST` against a temp dir), and the
production start command was run directly against the built output and local Mongo
(SPA at `/`, deep routes, assets, `/api/health`, JSON 404). The image build runs
where Docker exists — CI and the deploy platform.
