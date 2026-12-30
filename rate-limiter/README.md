# Portfolio rate limiter

This Worker hosts the strongly consistent Durable Object used by the portfolio's
Cloudflare Pages Functions. It is a private Durable Object host and does not
expose a public `workers.dev` endpoint.

- A separate Durable Object is selected for each deployment branch, endpoint and
  HMAC-SHA-256 pseudonym of the Cloudflare-provided client IP.
- A 256-bit secret key prevents offline dictionary matching of client identifiers.
- Raw client IP addresses are not written to Durable Object names or storage.
- Chat limit: 8 requests per minute per client.
- Contact limit: 3 parseable submissions per minute per client, including invalid forms.
- SQLite performs each counter increment as one atomic UPSERT.
- An alarm removes expired counter data.
- If the namespace or HMAC secret is missing, rate limiting fails closed with HTTP 503.

## Required Pages secret

Set `RATE_LIMITER_HASH_SECRET` as an encrypted secret in both the Preview and
Production environments of the `tharaka-portfolio` Pages project. Use a
cryptographically random value with at least 32 bytes of entropy. Never commit
it to Git, put it in a Wrangler vars block, or expose it in logs.

The live Pages project must also have the `RATE_LIMITER` Durable Object namespace
binding in both Preview and Production. It must point to the namespace created by
the `IpRateLimiter` class in this Worker. Keep the production Workers AI binding
named `AI` intact.

Rotating the HMAC secret changes client identifiers and resets active rate-limit
windows. Rotate only when needed, and update Preview and Production together.

## Deploy the Worker

Use a Cloudflare API token with permission to deploy Workers and account access:

```powershell
$env:CLOUDFLARE_API_TOKEN = "YOUR_TOKEN"
$env:CLOUDFLARE_ACCOUNT_ID = "YOUR_ACCOUNT_ID"
npx wrangler@4 deploy --config rate-limiter/wrangler.toml
```

The Worker is configured with `workers_dev = false` because Pages uses the
Durable Object namespace binding directly; a public Worker URL is unnecessary.

For repeatable Worker deployments from GitHub Actions, configure repository
Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, then run
the manual **Deploy portfolio rate limiter Worker** workflow.

## Local integration tests

The repository integration test starts the Worker locally and attaches its
Durable Object to `wrangler pages dev`. It injects a test-only HMAC key through
the CLI and never uses the Production or Preview secret. It does not submit
contact forms to Formspree and does not invoke a live AI model.
