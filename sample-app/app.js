const APP_NAME = "DeployDesk Demo App";
const DEFAULT_NAME = "World";
const MAX_NAME_LENGTH = 40;

const HTML_HEADERS = {
  "cache-control": "no-store",
  "content-security-policy":
    "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "content-type": "text/html; charset=utf-8",
};

function readIdentity(env = {}) {
  const version = typeof env.APP_VERSION === "string" && env.APP_VERSION.trim() ? env.APP_VERSION.trim() : "local";
  const deploymentId =
    typeof env.DEPLOYMENT_ID === "string" && env.DEPLOYMENT_ID.trim() ? env.DEPLOYMENT_ID.trim() : "local";
  return { version, deploymentId };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeName(value) {
  if (typeof value !== "string") return DEFAULT_NAME;
  const cleaned = value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return DEFAULT_NAME;
  return Array.from(cleaned).slice(0, MAX_NAME_LENGTH).join("").trim() || DEFAULT_NAME;
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "cache-control": "no-store",
      "content-type": "application/json; charset=utf-8",
      "x-content-type-options": "nosniff",
    },
  });
}

function renderPage(identity, runtimeLabel) {
  const version = escapeHtml(identity.version);
  const deploymentId = escapeHtml(identity.deploymentId);
  const runtime = escapeHtml(runtimeLabel);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${APP_NAME} · ${version}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23116a4b'/%3E%3Ctext x='32' y='43' font-family='Arial,sans-serif' font-size='29' font-weight='700' text-anchor='middle' fill='%23fff'%3EDD%3C/text%3E%3C/svg%3E">
<style>
  :root {
    color-scheme: light;
    --paper: #f1eee4;
    --panel: #fbfaf5;
    --ink: #16231d;
    --muted: #5b6a62;
    --line: #c8c5b8;
    --accent: #116a4b;
    --accent-strong: #0b5038;
    --accent-soft: #dcece4;
    --signal: #c75b23;
    --chip: #e9e5d8;
    --code-bg: #12201a;
    --code-text: #d9f5e6;
    --shadow: 0 20px 45px -34px rgba(15, 35, 25, 0.55);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
      --paper: #101713;
      --panel: #17211b;
      --ink: #edf3ec;
      --muted: #a7b7ac;
      --line: #2c3a32;
      --accent: #5fd6a2;
      --accent-strong: #8be8bd;
      --accent-soft: #1d3228;
      --signal: #f09a5b;
      --chip: #223128;
      --code-bg: #0a110d;
      --code-text: #c7f5de;
      --shadow: 0 20px 45px -34px rgba(0, 0, 0, 0.9);
    }
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    background-color: var(--paper);
    background-image:
      linear-gradient(rgba(17, 106, 75, 0.045) 1px, transparent 1px),
      linear-gradient(90deg, rgba(17, 106, 75, 0.045) 1px, transparent 1px);
    background-size: 28px 28px;
    color: var(--ink);
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    line-height: 1.55;
    -webkit-font-smoothing: antialiased;
  }
  .page { max-width: 1080px; margin: 0 auto; padding: 24px 20px 48px; }
  .topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 6px 0 26px; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; letter-spacing: -0.01em; }
  .brand-mark {
    display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9px;
    background: var(--accent); color: #fff; font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
    font-size: 13px; letter-spacing: 0.02em;
  }
  .brand-soft { color: var(--muted); font-weight: 500; }
  .live-pill {
    display: inline-flex; align-items: center; gap: 8px; padding: 7px 12px; border: 1px solid var(--line);
    border-radius: 999px; background: var(--panel); font-size: 12px; font-weight: 600;
    letter-spacing: 0.04em; text-transform: uppercase; white-space: nowrap;
  }
  .live-dot {
    width: 8px; height: 8px; border-radius: 50%; background: var(--accent);
    box-shadow: 0 0 0 4px var(--accent-soft); animation: pulse 2.2s ease-in-out infinite;
  }
  @keyframes pulse { 50% { box-shadow: 0 0 0 7px transparent; } }
  .hero { padding: 28px 0 30px; max-width: 880px; }
  .eyebrow {
    margin: 0 0 14px; color: var(--accent); font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
    font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase;
  }
  h1 {
    margin: 0 0 18px; font-family: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif;
    font-size: clamp(2.35rem, 6vw, 4.5rem); font-weight: 700; line-height: 0.98; letter-spacing: -0.035em;
    text-wrap: balance;
  }
  .lede { margin: 0 0 24px; max-width: 700px; color: var(--muted); font-size: clamp(1rem, 1.6vw, 1.12rem); }
  code, .mono { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; }
  .lede code { padding: 2px 6px; border-radius: 5px; background: var(--chip); color: var(--ink); font-size: 0.9em; }
  .hero-actions { display: flex; flex-wrap: wrap; gap: 10px; }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    min-height: 42px; padding: 10px 16px; border: 1px solid var(--line); border-radius: 10px;
    background: var(--panel); color: var(--ink); text-decoration: none; font: inherit; font-size: 14px;
    font-weight: 650; cursor: pointer; transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
  }
  .btn:hover { border-color: var(--accent); transform: translateY(-1px); }
  .btn:active { transform: translateY(0); }
  .btn:focus-visible, input:focus-visible, pre:focus-visible, a:focus-visible {
    outline: 3px solid var(--signal); outline-offset: 2px;
  }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  @media (prefers-color-scheme: dark) { .btn-primary { color: #082016; } }
  .btn-primary:hover { background: var(--accent-strong); border-color: var(--accent-strong); }
  .btn-small { min-height: 38px; padding: 8px 13px; font-size: 13px; }
  .identity-grid { display: grid; grid-template-columns: 1fr 1.5fr 1fr; gap: 14px; margin-bottom: 22px; }
  .identity-card, .card {
    border: 1px solid var(--line); border-radius: 16px; background: var(--panel); box-shadow: var(--shadow);
  }
  .identity-card { padding: 18px 20px; min-width: 0; }
  .identity-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .label {
    margin: 0; color: var(--muted); font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
    font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
  }
  .value { margin: 8px 0 6px; font-size: 1.15rem; font-weight: 650; line-height: 1.25; overflow-wrap: anywhere; }
  .value-lg { font-size: clamp(1.45rem, 2.6vw, 1.9rem); color: var(--accent); letter-spacing: -0.02em; }
  .value-mono { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 0.95rem; letter-spacing: -0.01em; }
  .hint { margin: 0; color: var(--muted); font-size: 12.5px; }
  .copy-btn {
    border: 1px solid var(--line); border-radius: 8px; background: transparent; color: var(--muted);
    font: inherit; font-size: 11.5px; font-weight: 600; padding: 4px 9px; cursor: pointer;
  }
  .copy-btn:hover { border-color: var(--accent); color: var(--ink); }
  .two-col { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 14px; margin-bottom: 14px; align-items: start; }
  .card { padding: 22px; min-width: 0; }
  .card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
  h2 { margin: 0 0 10px; font-size: 1.15rem; letter-spacing: -0.015em; }
  .card-head h2 { margin: 0; }
  .card-copy { margin: 0 0 16px; color: var(--muted); font-size: 14px; }
  .status-chip {
    display: inline-flex; align-items: center; padding: 4px 9px; border-radius: 999px;
    background: var(--chip); color: var(--muted); font-size: 11.5px; font-weight: 650; white-space: nowrap;
  }
  .api-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 14px; }
  .hello-form { display: flex; gap: 8px; flex: 1 1 220px; }
  .hello-form input {
    flex: 1; min-width: 0; min-height: 38px; padding: 8px 11px; border: 1px solid var(--line);
    border-radius: 9px; background: var(--paper); color: var(--ink); font: inherit; font-size: 13px;
  }
  .output-wrap { overflow: hidden; border: 1px solid var(--line); border-radius: 12px; background: var(--code-bg); }
  .output-bar {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    padding: 9px 13px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
  .output-bar .label { color: rgba(217, 245, 230, 0.62); }
  .latency { color: var(--code-text); font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 11.5px; }
  pre {
    margin: 0; padding: 14px 13px; min-height: 146px; max-height: 260px; overflow: auto;
    color: var(--code-text); font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
    font-size: 12.5px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere;
  }
  .steps { margin: 14px 0 0; padding: 0; list-style: none; display: grid; gap: 14px; }
  .steps li { display: flex; gap: 12px; align-items: flex-start; }
  .step-num {
    flex: 0 0 auto; display: inline-grid; place-items: center; width: 27px; height: 27px; border-radius: 8px;
    background: var(--accent-soft); color: var(--accent); font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
    font-size: 10.5px; font-weight: 700;
  }
  .steps strong { display: block; font-size: 13.5px; line-height: 1.35; }
  .steps span:not(.step-num) { display: block; margin-top: 3px; color: var(--muted); font-size: 12.5px; line-height: 1.45; }
  .endpoints-card { margin-bottom: 14px; }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
  th { color: var(--muted); font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 10.5px; letter-spacing: 0.08em; text-transform: uppercase; }
  tr:last-child td { border-bottom: 0; }
  td:first-child { white-space: nowrap; }
  td code { color: var(--accent); font-size: 12.5px; font-weight: 600; }
  .footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 18px; padding: 10px 2px 0; color: var(--muted); font-size: 12.5px; }
  .footer code { color: var(--ink); }
  .sr-only, .sr-only:not(:focus):not(:active) {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
    clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }
  @media (max-width: 860px) {
    .identity-grid { grid-template-columns: 1fr 1fr; }
    .identity-wide { grid-column: 1 / -1; order: 3; }
    .two-col { grid-template-columns: 1fr; }
  }
  @media (max-width: 560px) {
    .page { padding: 16px 14px 36px; }
    .identity-grid { grid-template-columns: 1fr; }
    .identity-wide { order: 0; }
    .card { padding: 18px; }
    .hero { padding: 18px 0 22px; }
    .pill-extra { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .live-dot { animation: none; }
    .btn { transition: none; }
  }
</style>
</head>
<body>
<div class="page">
  <header class="topbar">
    <div class="brand"><span class="brand-mark" aria-hidden="true">DD</span><span>DeployDesk <span class="brand-soft">Demo App</span></span></div>
    <span class="live-pill"><span class="live-dot" aria-hidden="true"></span>Live<span class="pill-extra"> deployment</span></span>
  </header>

  <main>
    <section class="hero">
      <p class="eyebrow">GitHub Actions → Cloudflare Workers</p>
      <h1>This page is proof that the deployment pipeline works.</h1>
      <p class="lede">DeployDesk Lite triggered a GitHub Actions workflow. The workflow deployed this Cloudflare Worker with its own build version and deployment ID, then checked the live <code>/health</code> response before the run turned green.</p>
      <nav class="hero-actions" aria-label="Quick actions">
        <a class="btn btn-primary" href="#try-it">Try the live API</a>
        <a class="btn" href="/health">View /health JSON</a>
      </nav>
    </section>

    <section class="identity-grid" aria-label="Current deployment identity">
      <article class="identity-card">
        <p class="label">App version</p>
        <p class="value value-lg" id="version-value">${version}</p>
        <p class="hint">Passed as APP_VERSION by the workflow</p>
      </article>
      <article class="identity-card identity-wide">
        <div class="identity-head">
          <p class="label">Deployment ID</p>
          <button type="button" class="copy-btn" id="copy-id" data-id="${deploymentId}">Copy ID</button>
        </div>
        <p class="value value-mono" id="deployment-id">${deploymentId}</p>
        <p class="hint">Matches the GitHub run named “DeployDesk deployment &lt;id&gt;”</p>
      </article>
      <article class="identity-card">
        <p class="label">Runtime</p>
        <p class="value" id="runtime-value">${runtime}</p>
        <p class="hint">Served live from the Worker</p>
      </article>
    </section>

    <section class="two-col">
      <article class="card" id="try-it">
        <div class="card-head">
          <h2>Live API check</h2>
          <span class="status-chip" id="api-status">Checking API…</span>
        </div>
        <p class="card-copy">These controls call this same deployment. If the Worker were not live, the page could not answer.</p>
        <div class="api-actions">
          <button type="button" class="btn btn-small" id="ping-btn">Ping API</button>
          <form id="hello-form" class="hello-form">
            <label class="sr-only" for="name-input">Your name</label>
            <input id="name-input" name="name" value="Teacher" maxlength="40" autocomplete="off" placeholder="Enter a name">
            <button type="submit" class="btn btn-small">Say hello</button>
          </form>
        </div>
        <div class="output-wrap">
          <div class="output-bar"><span class="label">Response</span><span class="latency" id="latency">—</span></div>
          <pre id="api-output" tabindex="0" aria-live="polite">Loading /api/info …</pre>
        </div>
      </article>

      <article class="card">
        <h2>How this deployment happened</h2>
        <ol class="steps">
          <li><span class="step-num">01</span><div><strong>DeployDesk queues the deployment.</strong><span>The API creates a record with a random UUID and asks GitHub to dispatch the workflow.</span></div></li>
          <li><span class="step-num">02</span><div><strong>GitHub Actions runs the workflow.</strong><span>Wrangler deploys this Worker with APP_VERSION and DEPLOYMENT_ID for this exact run.</span></div></li>
          <li><span class="step-num">03</span><div><strong>Cloudflare publishes the new build.</strong><span>The Worker is live on its public workers.dev URL with the new variables.</span></div></li>
          <li><span class="step-num">04</span><div><strong>The workflow verifies /health.</strong><span>It retries until the live status, version, and deployment ID match this run.</span></div></li>
          <li><span class="step-num">05</span><div><strong>DeployDesk records success.</strong><span>Signed GitHub webhooks update the deployment; a one-minute sweep is the backup.</span></div></li>
        </ol>
      </article>
    </section>

    <section class="card endpoints-card">
      <h2>Endpoints in this deployment</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th scope="col">Endpoint</th><th scope="col">What it returns</th></tr></thead>
          <tbody>
            <tr><td><code>GET /</code></td><td>This live deployment page.</td></tr>
            <tr><td><code>GET /health</code></td><td>The pipeline contract: status, version, and deployment_id.</td></tr>
            <tr><td><code>GET /api/info</code></td><td>JSON metadata about this running Worker.</td></tr>
            <tr><td><code>GET /api/ping</code></td><td>Simple liveness response with the server time.</td></tr>
            <tr><td><code>GET /api/hello?name=Teacher</code></td><td>A safe, personalized JSON greeting from the live deployment.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>

  <footer class="footer">
    <span>Deployed by GitHub Actions and verified at <code>/health</code>.</span>
    <span>Monitored by DeployDesk Lite.</span>
  </footer>
</div>
<script>${CLIENT_SCRIPT}</script>
</body>
</html>`;
}

const CLIENT_SCRIPT = `(function () {
  var output = document.getElementById('api-output');
  var latency = document.getElementById('latency');
  var apiStatus = document.getElementById('api-status');
  var pingBtn = document.getElementById('ping-btn');
  var form = document.getElementById('hello-form');
  var nameInput = document.getElementById('name-input');
  var copyBtn = document.getElementById('copy-id');

  function setStatus(text) {
    if (apiStatus) apiStatus.textContent = text;
  }

  function callApi(path) {
    var started = performance.now();
    return fetch(path, { headers: { accept: 'application/json' }, cache: 'no-store' })
      .then(function (response) {
        var elapsed = Math.max(0, Math.round(performance.now() - started));
        return response.json().catch(function () { return { error: 'invalid_json' }; }).then(function (data) {
          if (latency) latency.textContent = elapsed + ' ms';
          setStatus(response.ok ? 'API OK · ' + response.status : 'API error · ' + response.status);
          if (output) output.textContent = JSON.stringify(data, null, 2);
        });
      })
      .catch(function (error) {
        if (latency) latency.textContent = '—';
        setStatus('API unreachable');
        if (output) {
          output.textContent = JSON.stringify({ error: 'request_failed', message: String((error && error.message) || error) }, null, 2);
        }
      });
  }

  if (pingBtn) {
    pingBtn.addEventListener('click', function () { callApi('/api/ping'); });
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = nameInput ? nameInput.value.trim() : '';
      callApi('/api/hello?name=' + encodeURIComponent(name || 'World'));
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var id = copyBtn.getAttribute('data-id') || '';
      var original = 'Copy ID';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(id).then(function () {
          copyBtn.textContent = 'Copied';
        }).catch(function () {
          copyBtn.textContent = 'Copy failed';
        });
      } else {
        copyBtn.textContent = 'Copy failed';
      }
      setTimeout(function () { copyBtn.textContent = original; }, 1600);
    });
  }

  callApi('/api/info');
})();`;

function renderRuntimeLabel(meta = {}) {
  if (meta.runtime === "cloudflare-worker") {
    const colo = meta.cf && typeof meta.cf.colo === "string" ? meta.cf.colo : "";
    return colo ? `Cloudflare Worker · ${colo}` : "Cloudflare Worker";
  }
  return "Local Node preview";
}

export function handleRequest(request, env = {}, meta = {}) {
  const url = new URL(request.url);
  const identity = readIdentity(env);
  const runtime = meta.runtime === "cloudflare-worker" ? "cloudflare-worker" : "node-local";
  const colo = meta.cf && typeof meta.cf.colo === "string" ? meta.cf.colo : null;
  const timestamp = () => new Date().toISOString();

  if (request.method !== "GET") {
    return jsonResponse({ error: "not_found" }, 404);
  }

  if (url.pathname === "/health") {
    return jsonResponse({
      status: "ok",
      version: identity.version,
      deployment_id: identity.deploymentId,
    });
  }

  if (url.pathname === "/api/info") {
    return jsonResponse({
      app: APP_NAME,
      status: "ok",
      version: identity.version,
      deployment_id: identity.deploymentId,
      runtime,
      location: colo,
      timestamp: timestamp(),
    });
  }

  if (url.pathname === "/api/ping") {
    return jsonResponse({
      ok: true,
      message: "pong",
      version: identity.version,
      timestamp: timestamp(),
    });
  }

  if (url.pathname === "/api/hello") {
    const name = sanitizeName(url.searchParams.get("name"));
    return jsonResponse({
      ok: true,
      name,
      greeting: `Hello, ${name}! This response came from the live deployment.`,
      version: identity.version,
      deployment_id: identity.deploymentId,
      timestamp: timestamp(),
    });
  }

  if (url.pathname === "/" || url.pathname === "/index.html") {
    return new Response(renderPage(identity, renderRuntimeLabel(meta)), {
      status: 200,
      headers: HTML_HEADERS,
    });
  }

  return jsonResponse({ error: "not_found" }, 404);
}
