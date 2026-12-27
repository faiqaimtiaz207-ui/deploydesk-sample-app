# DeployDesk sample application

A tiny service used to exercise the GitHub Actions -> Cloudflare Workers deployment pipeline.

- `GET /health` returns `status`, `version`, and `deployment_id` as JSON.
- `GET /` returns the same build identity for quick inspection.
- `worker.js` is the Cloudflare Worker deployed by the workflow. `wrangler.toml` configures it.
- `server.js` is a dependency-free Node.js copy for local checks. `APP_VERSION` and `DEPLOYMENT_ID` come from the environment; both versions use `local` defaults.
- `APP_VERSION` and `DEPLOYMENT_ID` are passed by the workflow with Wrangler `--var` so the live `/health` response proves the exact workflow deployment is running.

Run the Node copy locally with `npm start` from this directory, then visit `http://localhost:8080/health`.

Deployments are published by the repository workflow at `.github/workflows/deploy-sample.yml`. DeployDesk triggers that workflow and tracks its progress.
