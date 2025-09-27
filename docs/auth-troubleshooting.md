# Auth Troubleshooting

## Symptom

- Frontend and API login attempts for `admin@dinkhouse.com` returned `Invalid credentials`.
- Supabase RPC called via PostgREST showed `{ "success": false, "error": "Invalid credentials" }` even with the documented development password `DevPassword123!`.

## Root Cause

- The stored bcrypt hash for the seeded admin account no longer matched the expected development password.
- Other seeded admin accounts still verified correctly, so the failure was isolated to the super-admin row in `app_auth.user_accounts`.

## Resolution Steps

1. Verify the Supabase RPC directly:
   ```bash
   curl -s \
     -H 'Content-Type: application/json' \
     -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
     -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
     -H 'Accept-Profile: api' \
     -H 'Content-Profile: api' \
     -X POST http://localhost:9003/rpc/login_safe \
     -d '{"email":"admin@dinkhouse.com","password":"DevPassword123!"}'
   ```
2. Inspect the stored hash and password check:
   ```sql
   SELECT verify_password('DevPassword123!', password_hash)
   FROM app_auth.user_accounts
   WHERE email = 'admin@dinkhouse.com';
   ```
   Result was `false`, confirming a mismatch.
3. Reset the hash (clearing lockouts at the same time):
   ```sql
   UPDATE app_auth.user_accounts
   SET password_hash = crypt('DevPassword123!', gen_salt('bf', 8)),
       failed_login_attempts = 0,
       locked_until = NULL
   WHERE email = 'admin@dinkhouse.com';
   ```
4. Re-run the RPC to confirm `{ "success": true, ... }`.

## Frontend Alignment

- The Next.js route at `app/api/auth/login/route.ts` now calls:
  ```ts
  const { data, error } = await supabase
    .schema("api")
    .rpc("login_safe", { email, password });
  ```
- `.env.local` sets `NEXT_PUBLIC_SUPABASE_URL=http://localhost:9002`, routing Supabase client traffic through Kong’s `/rest/v1` to ensure PostgREST is available.

## Prevention & Best Practices

- **Guard the seed account**: avoid manual updates that mutate `app_auth.user_accounts.password_hash` for seeded dev users. If you need to test lockouts or password flows, reset afterwards using the SQL above.
- **Automate verification**: add a lightweight health script or integration test that checks `verify_password('DevPassword123!', ...)` for `admin@dinkhouse.com`. Trigger it after migrations or seed resets.
- **Consistent base URL**: point Supabase clients at the Kong gateway (`http://localhost:9002`) so RPCs resolve under the `api` schema without extra headers. Always chain `.schema("api")` before calling custom functions.
- **Clear lockouts during resets**: when re-hashing passwords, also reset `failed_login_attempts` and `locked_until` to avoid confusing “invalid credentials” versus lockout behaviour.
