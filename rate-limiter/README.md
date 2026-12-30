# Portfolio rate limiter

This Worker hosts the strongly consistent Durable Object used by the portfolio's
Cloudflare Pages Functions.

- A separate Durable Object is selected for each deployment branch, endpoint and
  SHA-256 hash of the Cloudflare-provided client IP.
- Raw client IP addresses are not written to Durable Object storage.
- Chat limit: 8 requests per minute per client.
- Contact lead limit: 3 requests per minute per client.
- SQLite performs each counter increment as one atomic UPSERT.
- An alarm removes expired counter data.
- The Worker does not expose a public rate-limit API; its HTTP handler returns 404.

## Deploy the Worker

Use a Cloudflare API token with permission to deploy Workers and account access:

```powershell
$env:CLOUDFLARE_API_TOKEN = "YOUR_TOKEN"
$env:CLOUDFLARE_ACCOUNT_ID = "YOUR_ACCOUNT_ID"
npx wrangler@4 deploy --config rate-limiter/wrangler.toml
```

Then bind the created Durable Object namespace to the Pages project using the
binding name `RATE_LIMITER` in both Production and Preview. The binding's
namespace must be the namespace created by the `IpRateLimiter` class in this
Worker. Redeploy the Pages project after adding the binding.

The live project binding is provisioned as part of the Security Update 1.0 rollout.
For repeatable Worker deployments from GitHub Actions, configure repository
Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

## Local integration tests

The repository integration test starts this Worker locally and attaches its
Durable Object to `wrangler pages dev`. It does not submit contact forms to
Formspree and does not invoke a live AI model.
