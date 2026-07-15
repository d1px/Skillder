# Launch checklist — the three things that need YOUR accounts

Everything below is blocked on credentials only you can create. Each section
lists your steps, then what gets built once the keys exist. The code seams are
already in place, so none of these change existing behaviour until enabled.

## 1. Deploy to Render + MongoDB Atlas (~20 min, free tiers)

**Your steps:**

1. **Atlas**: create a free M0 cluster at mongodb.com/atlas → Database Access:
   add a user → Network Access: allow `0.0.0.0/0` (or Render's IPs) → copy the
   `mongodb+srv://…` connection string.
2. **GitHub**: push this repo (private is fine).
3. **Render**: New → **Blueprint** → select the repo. It reads `render.yaml`.
4. In the service's Environment tab set the two `sync: false` secrets:
   - `MONGO_URI` = the Atlas string
   - `CLIENT_ORIGIN` = the service's own `https://….onrender.com` URL
5. Deploy. Render builds the Dockerfile and health-checks `/api/health`.
6. Seed the demo world from your machine (the app refuses to seed in prod):
   `MONGO_URI="mongodb+srv://…" pnpm seed`

**Recommended extras:** set `CLOUDINARY_URL` (free tier) so avatars survive
redeploys, and `SMTP_URL` (e.g. a free Resend/Brevo SMTP) for real email.

Full detail: `docs/deployment.md`.

## 2. OAuth — Google & GitHub login (the "· soon" buttons)

**Your steps:**

- **Google**: console.cloud.google.com → new project → OAuth consent screen
  (External, add yourself as test user) → Credentials → OAuth Client ID (Web).
  Authorized redirect URI: `https://<your-domain>/api/auth/google/callback`
  (plus `http://localhost:4000/api/auth/google/callback` for dev).
  → gives `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET`.
- **GitHub**: Settings → Developer settings → OAuth Apps → New. Callback:
  `https://<your-domain>/api/auth/github/callback` (dev twin likewise).
  → gives `GITHUB_CLIENT_ID` + `GITHUB_CLIENT_SECRET`.

**Then I build (one phase):** an OAuth service behind the same env-gated seam
as uploads/payments/email — authorization-code flow, `/api/auth/:provider` +
`/api/auth/:provider/callback`, account linking by verified email (existing
password accounts gain a provider, new visitors get an account with
`onboardingCompleted: false` and enter the wizard), then the same refresh-
cookie session as password login. Buttons enable automatically when the env
vars exist; without them they stay honest "· soon".

## 3. Stripe — real subscription billing

**Your steps:**

1. stripe.com → activate a **test-mode** account (no business details needed
   to develop).
2. Create a Product ("Skillder Premium") with a **recurring £/$9 monthly
   price** → copy the `price_…` id.
3. Developers → API keys → copy the `sk_test_…` secret key.
4. (After deploy) Developers → Webhooks → endpoint
   `https://<your-domain>/api/billing/webhook` → copy the `whsec_…` secret.

**Then I build (one phase):** a `StripePaymentProvider` implementing the
existing `PaymentProvider` interface — Checkout Session on subscribe, customer
portal or API-cancel on cancel — plus the webhook endpoint that flips
`isPremium` on `checkout.session.completed` / clears it on
`customer.subscription.deleted`. The billing service, routes, client and tests
don't change: that was the whole point of the seam (journal 09). Env:
`STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`.

---

**Order that makes sense:** deploy first (everything else wants a public URL
for callbacks/webhooks) → OAuth → Stripe.
