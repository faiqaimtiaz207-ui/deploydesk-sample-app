# DeployDesk sample app

This repository is a small deployment target used to demonstrate the DeployDesk Lite pipeline.

## Contents

- `sample-app/worker.js` — dependency-free Cloudflare Worker. `GET /health` returns `status`, `version`, and `deployment_id`.
- `sample-app/server.js` — matching Node.js copy for local checks.
- `sample-app/wrangler.toml` — Cloudflare Worker configuration.
- `.github/workflows/deploy-sample.yml` — manually triggered workflow that deploys the Worker with Wrangler and verifies the live `/health` identity.

## Pipeline

1. DeployDesk Lite starts **Actions → Deploy sample app** with a unique `deployment_id`.
2. The workflow runs `wrangler deploy` with `APP_VERSION` and `DEPLOYMENT_ID` set to this run's values.
3. It polls `SAMPLE_APP_URL/health` until `status`, `version`, and `deployment_id` match this run.

## One-time setup (free, no credit card)

1. Create a free Cloudflare account and open **Workers & Pages** once to choose your `workers.dev` subdomain.
2. Copy your Cloudflare Account ID.
3. Create an API token using the **Edit Cloudflare Workers** template.
4. In this repository's **Settings → Secrets and variables → Actions**:
   - Add secret `CLOUDFLARE_API_TOKEN` (the API token).
   - Add secret `CLOUDFLARE_ACCOUNT_ID` (the Account ID).
   - Add variable `SAMPLE_APP_URL` = `https://deploydesk-lite-sample.<your-subdomain>.workers.dev`.
5. Run **Actions → Deploy sample app** manually once to confirm it deploys and verifies `/health`.

Never store tokens, `.env` files, or private keys in this repository.
