# DeployDesk Demo Worker

A tiny dependency-free Cloudflare Worker used to demonstrate the DeployDesk Lite deployment pipeline.

## Endpoints

| Endpoint | Response |
| --- | --- |
| `GET /` | HTML deployment page showing `APP_VERSION`, `DEPLOYMENT_ID`, runtime, deployment steps, and live API buttons |
| `GET /health` | `{"status":"ok","version":"...","deployment_id":"..."}` — required by the workflow and DeployDesk |
| `GET /api/info` | JSON metadata (app name, version, deployment ID, runtime, Cloudflare colo, timestamp) |
| `GET /api/ping` | `{"ok":true,"message":"pong","version":"...","timestamp":"..."}` |
| `GET /api/hello?name=Teacher` | Safe JSON greeting; names are trimmed, control characters removed, and capped at 40 characters |

Everything else returns `404 {"error":"not_found"}`. All responses include `cache-control: no-store`; HTML responses also send a restrictive Content Security Policy.

## Files

- `app.js` — shared request handler and page renderer.
- `worker.js` — Worker entrypoint (`fetch(request, env)`).
- `server.js` — Node.js preview server.
- `app.test.mjs` — Node test suite (`npm test` in this folder).
- `wrangler.toml` — Worker name (`deploydesk-lite-sample`) and entry file.

`APP_VERSION` and `DEPLOYMENT_ID` come from Wrangler `--var` during deployment, or from environment variables for the local Node server (defaults: `local`). The workflow passes them so the live `/health` response proves that this exact workflow run is serving traffic.

Run the Node preview locally:

```sh
npm start
# http://localhost:8080/
# http://localhost:8080/health
```

Run the tests:

```sh
npm test
```

Deployments are published by `.github/workflows/deploy-sample.yml`. DeployDesk Lite triggers that workflow and tracks its progress.
