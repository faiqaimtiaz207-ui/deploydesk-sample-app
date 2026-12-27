# DeployDesk sample app

This repository is a small deployment target used to demonstrate the DeployDesk Lite pipeline.

## Contents

- `sample-app/` — dependency-free Node.js service. `GET /health` returns `status`, `version`, and `deployment_id`.
- `.github/workflows/deploy-sample.yml` — manually triggered workflow that builds the `sample-app/` Docker image, publishes it to GitHub Container Registry (GHCR), triggers a Render deploy, and verifies the live `/health` identity.

## Pipeline

1. DeployDesk Lite starts **Actions → Deploy sample app** with a unique `deployment_id`.
2. The workflow pushes `ghcr.io/<owner>/deploydesk-lite-sample:latest` and a versioned tag.
3. Unless `publish_only` is checked, the workflow calls the Render deploy hook with the versioned image tag and polls the live `/health` URL until `version` and `deployment_id` match this run.

## One-time setup

1. Run **Deploy sample app** with `publish_only` checked to publish the first image.
2. Make the `deploydesk-lite-sample` GHCR package public (it contains no secrets) or configure a read-only registry credential in Render.
3. Create a **Render Free Web Service** from the existing image `ghcr.io/faiqaimtiaz207-ui/deploydesk-lite-sample:latest` with health check path `/health`.
4. In this repository's **Settings → Secrets and variables → Actions**:
   - Add secret `RENDER_DEPLOY_HOOK_URL` (the Render service's deploy hook URL).
   - Add variable `SAMPLE_APP_URL` (the Render service base URL, without `/health`).
5. Run **Deploy sample app** with `publish_only` unchecked.

Never store tokens, `.env` files, or private keys in this repository.
