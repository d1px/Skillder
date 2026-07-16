# API testing — Postman & curl

Two ways to drive every endpoint, exactly as the module labs do: Postman for
the GUI walkthrough, curl for the terminal demo.

## Postman

Import `docs/postman/skillder.postman_collection.json` (43 requests, 11
folders). Then:

1. Check `{{base_url}}` — defaults to `http://localhost:4000/api`.
2. Run **Auth → Login** — its test script captures `{{access_token}}` and
   `{{my_user_id}}`; the refresh cookie lands in Postman's cookie jar
   automatically. Every protected request inherits `Bearer {{access_token}}`
   from the collection.
3. A collection-wide test asserts the `{ success, data, message, error }`
   envelope on every JSON response; create-type requests capture ids
   (`{{listing_id}}`, `{{match_id}}`, `{{session_id}}`, …) for the requests
   that follow.
4. For the admin folder, re-run Login as `admin@skillder.app` first.

## curl — the full catalogue

Setup once per terminal (uses [jq](https://jqlang.org) to pull the token; the
`-c/-b cookies.txt` flags carry the refresh cookie like a browser would):

```bash
API=http://localhost:4000/api
TOKEN=$(curl -s -c cookies.txt -X POST $API/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@skillder.app","password":"skillder123"}' \
  | jq -r '.data.accessToken')
AUTH="Authorization: Bearer $TOKEN"
```

### Health & auth

```bash
curl $API/health
curl -X POST $API/auth/register -H 'Content-Type: application/json' \
  -d '{"name":"Curl Tester","email":"curl@test.dev","password":"curl-pass-123"}'
curl -s -H "$AUTH" $API/auth/me
curl -s -b cookies.txt -c cookies.txt -X POST $API/auth/refresh          # rotates the cookie
curl -X POST $API/auth/forgot -H 'Content-Type: application/json' -d '{"email":"user@skillder.app"}'
curl -X POST $API/auth/reset  -H 'Content-Type: application/json' \
  -d '{"token":"<token-from-email>","password":"brand-new-pass-1"}'
curl -b cookies.txt -X POST $API/auth/logout
```

### Users & profile

```bash
curl -s -H "$AUTH" $API/users/me
curl -s -H "$AUTH" -X PATCH $API/users/me -H 'Content-Type: application/json' \
  -d '{"bio":"Updated over curl","city":"London, UK"}'
curl -s -H "$AUTH" -X POST $API/users/me/onboarding
curl -s $API/users/<USER_ID>/reputation                                   # public
curl -s -H "$AUTH" -X POST $API/users/<USER_ID>/endorse \
  -H 'Content-Type: application/json' -d '{"skill":"React"}'
```

### Listings (search / filter / sort / paginate)

```bash
curl -s "$API/listings?q=react&categories=tech&format=Online&minRating=4&sort=rating&page=1&limit=12"
curl -s $API/listings/<LISTING_ID>
curl -s -H "$AUTH" -X POST $API/listings -H 'Content-Type: application/json' \
  -d '{"title":"React mentoring over curl","blurb":"Pairing on components and hooks, 45-minute sessions.","category":"tech","format":"Online","looking":["Spanish"]}'
curl -s -H "$AUTH" -X PATCH  $API/listings/<LISTING_ID> -H 'Content-Type: application/json' -d '{"title":"Renamed"}'
curl -s -H "$AUTH" -X DELETE $API/listings/<LISTING_ID>
```

### Discover, swipes, matches

```bash
curl -s -H "$AUTH" "$API/discover?limit=10"
curl -s -H "$AUTH" $API/discover/likes
curl -s -H "$AUTH" -X POST $API/swipes -H 'Content-Type: application/json' \
  -d '{"targetId":"<USER_ID>","direction":"like"}'
curl -s -H "$AUTH" $API/matches
```

### Chat

```bash
curl -s -H "$AUTH" $API/conversations
curl -s -H "$AUTH" "$API/matches/<MATCH_ID>/messages?limit=30"
curl -s -H "$AUTH" -X POST $API/matches/<MATCH_ID>/messages \
  -H 'Content-Type: application/json' -d '{"body":"Hello over curl!"}'
curl -s -H "$AUTH" -X POST $API/matches/<MATCH_ID>/read
```

### Sessions & reviews

```bash
curl -s -H "$AUTH" -X POST $API/matches/<MATCH_ID>/sessions -H 'Content-Type: application/json' \
  -d '{"offeredSkill":"React","wantedSkill":"Spanish","scheduledAt":"2026-08-01T18:00:00.000Z","format":"Online","note":"First trade"}'
curl -s -H "$AUTH" $API/matches/<MATCH_ID>/sessions
curl -s -H "$AUTH" -X POST $API/sessions/<SESSION_ID>/respond \
  -H 'Content-Type: application/json' -d '{"action":"accept"}'    # accept|decline|complete|cancel
curl -s -H "$AUTH" -X POST $API/sessions/<SESSION_ID>/review \
  -H 'Content-Type: application/json' -d '{"rating":5,"text":"Great session!"}'
```

### Billing, notifications, reports

```bash
curl -s -H "$AUTH" $API/billing/status
curl -s -H "$AUTH" -X POST $API/billing/subscribe
curl -s -H "$AUTH" -X POST $API/billing/cancel
curl -s -H "$AUTH" $API/notifications
curl -s -H "$AUTH" -X POST $API/notifications/read
curl -s -H "$AUTH" -X POST $API/reports -H 'Content-Type: application/json' \
  -d '{"targetType":"listing","targetId":"<LISTING_ID>","reason":"spam","details":"Filed over curl."}'
```

### Admin (log in as `admin@skillder.app` to refresh `$TOKEN` first)

```bash
curl -s -H "$AUTH" $API/admin/stats
curl -s -H "$AUTH" "$API/admin/users?q=demo&page=1"
curl -s -H "$AUTH" -X PATCH $API/admin/users/<USER_ID>/suspend \
  -H 'Content-Type: application/json' -d '{"suspended":true}'
curl -s -H "$AUTH" "$API/admin/listings?page=1"
curl -s -H "$AUTH" -X DELETE $API/admin/listings/<LISTING_ID>
curl -s -H "$AUTH" "$API/admin/reports?status=open&page=1"
curl -s -H "$AUTH" -X PATCH $API/admin/reports/<REPORT_ID> \
  -H 'Content-Type: application/json' -d '{"status":"resolved"}'
```

### Failure-path demos (worth showing live)

```bash
curl -s $API/auth/me                                    # 401 — no token
curl -s -H "$AUTH" $API/admin/stats                     # 403 — role gate (as a non-admin)
curl -s $API/listings/banana                            # 400 — ObjectId validation, not a 500
curl -s $API/does-not-exist                             # 404 — JSON envelope, never HTML
```
