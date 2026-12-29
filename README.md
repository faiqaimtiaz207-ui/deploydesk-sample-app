# DeployDesk Demo App

This repository is the deployment target for **DeployDesk Lite**. It contains a tiny, dependency-free Cloudflare Worker that serves a public deployment page and JSON API, plus a matching Node.js preview server. DeployDesk Lite triggers this repository's GitHub Actions workflow; the workflow deploys the Worker with Wrangler and verifies the live `/health` response before it finishes.

Live Worker URL: <https://deploydesk-lite-sample.faiqaimtiaz-dev.workers.dev>

## What the demo app does

- `GET /` serves a responsive "DeployDesk Demo App" page showing the current build version, deployment ID, runtime, and the deployment steps, with live API buttons ("Ping API" and "Say hello").
- `GET /health` returns the pipeline contract as JSON: `{"status":"ok","version":"...","deployment_id":"..."}`. The workflow, DeployDesk tracking, and uptime monitoring use this endpoint.
- `GET /api/info` returns JSON metadata about the running Worker.
- `GET /api/ping` returns `pong` and the server timestamp.
- `GET /api/hello?name=Teacher` returns a safe, personalized JSON greeting.
- Any other path or non-GET request returns `404 {"error":"not_found"}`.

All responses are marked `no-store`. The page has no external dependencies or fonts, so it loads quickly anywhere.

## Files

- `sample-app/app.js` — shared request handler, HTML page, CSS, and inline client script.
- `sample-app/worker.js` — Cloudflare Worker entrypoint that calls the shared handler with `request.cf`.
- `sample-app/server.js` — dependency-free Node.js preview server (`npm start`).
- `sample-app/app.test.mjs` — automated tests for the endpoints and HTML escaping.
- `sample-app/wrangler.toml` — Worker name and configuration (keep `name = "deploydesk-lite-sample"` for this deployment).
- `.github/workflows/deploy-sample.yml` — manually triggered / DeployDesk-dispatched workflow that deploys with Wrangler and verifies the live `/health` identity.

## How it gets deployed

1. DeployDesk Lite's **Deploy sample app** button creates a queued deployment with a random UUID and dispatches **Actions → Deploy sample app** in this repository with `deployment_id` as the input.
2. The workflow names the run `DeployDesk deployment <uuid>` and builds `APP_VERSION` as `run-<run_number>.<attempt>`.
3. Wrangler deploys the Worker with `--var APP_VERSION:... --var DEPLOYMENT_ID:...`.
4. The workflow polls `SAMPLE_APP_URL/health` until the live JSON matches this run's `status`, `version`, and `deployment_id`.
5. GitHub sends signed webhooks to DeployDesk Lite, which updates the deployment from queued to running to success. A one-minute reconciliation sweep repairs any missed webhook.

A normal `git push` does **not** trigger a deployment. Push the code first, then click **Deploy sample app** in DeployDesk Lite (or run the workflow manually from the Actions tab).

## Local preview and tests

```sh
cd sample-app
npm start
# open http://localhost:8080/ and http://localhost:8080/health

npm test
```

Set `APP_VERSION` and `DEPLOYMENT_ID` to preview custom identity values:

```sh
APP_VERSION=run-local.1 DEPLOYMENT_ID=demo-local npm start
```

## One-time setup (already done for this repository)

The workflow expects these values in **Settings → Secrets and variables → Actions**:

- Secret `CLOUDFLARE_API_TOKEN` — Cloudflare API token created from the **Edit Cloudflare Workers** template.
- Secret `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account ID.
- Variable `SAMPLE_APP_URL` — Worker base URL without `/health` or a trailing slash, for example `https://deploydesk-lite-sample.<your-subdomain>.workers.dev`.

The repository must also be available to the DeployDesk Lite GitHub App installation. Never store tokens, `.env` files, or private keys in this repository.
