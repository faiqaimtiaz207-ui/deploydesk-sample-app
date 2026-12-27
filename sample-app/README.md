# DeployDesk sample application

A dependency-free Node.js service used to exercise the GitHub Actions -> GHCR -> Render deployment pipeline.

- `GET /health` returns `status`, `version`, and `deployment_id` as JSON.
- `GET /` returns the same build identity for quick inspection.
- `APP_VERSION` and `DEPLOYMENT_ID` are set as Docker build arguments by the workflow; local runs use `local` defaults.
- The container listens on port `8080` by default. Render sets `PORT` automatically when needed.

Run locally with `npm start` from this directory, then visit `http://localhost:8080/health`.

Deployments are built and published by the repository workflow at `.github/workflows/deploy-sample.yml`. DeployDesk triggers that workflow and tracks its progress.
