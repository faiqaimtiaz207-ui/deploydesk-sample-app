import test from "node:test";
import assert from "node:assert/strict";
import { handleRequest } from "./app.js";
import worker from "./worker.js";

const ENV = {
  APP_VERSION: "run-9.1",
  DEPLOYMENT_ID: "c81a53fd-62d5-4a09-8472-3281783467ad",
};
const META = { runtime: "cloudflare-worker", cf: { colo: "SIN" } };

function call(path, { env = ENV, method = "GET", meta = META } = {}) {
  return handleRequest(new Request(`https://demo.example${path}`, { method }), env, meta);
}

test("/health returns the exact pipeline verification contract", async () => {
  const response = await call("/health");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), {
    status: "ok",
    version: "run-9.1",
    deployment_id: ENV.DEPLOYMENT_ID,
  });
});

test("the Worker entrypoint serves /health with injected build identity", async () => {
  const response = await worker.fetch(new Request("https://demo.example/health"), {
    APP_VERSION: "run-3.2",
    DEPLOYMENT_ID: "manual-42",
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "ok",
    version: "run-3.2",
    deployment_id: "manual-42",
  });
});

test("missing variables fall back to local", async () => {
  const response = await call("/health", { env: {} });
  assert.deepEqual(await response.json(), { status: "ok", version: "local", deployment_id: "local" });
});

test("/ serves the HTML demo page and escapes build identity", async () => {
  const response = await call("/", {
    env: { APP_VERSION: "<img src=x onerror=alert(1)>", DEPLOYMENT_ID: 'id&"<script>' },
  });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^text\/html; charset=utf-8$/);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.match(response.headers.get("content-security-policy"), /default-src 'none'/);
  assert.match(response.headers.get("content-security-policy"), /connect-src 'self'/);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.ok(html.includes("DeployDesk Demo App"));
  assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(html.includes("id&amp;&quot;&lt;script&gt;"));
  assert.ok(!html.includes("<img src=x onerror=alert(1)>"));
  assert.ok(!html.includes("onerror=alert(1)>"));
  assert.ok(html.includes("<script>"));
});

test("/ renders the Cloudflare colo and identity in the page", async () => {
  const html = await (await call("/")).text();
  assert.ok(html.includes("run-9.1"));
  assert.ok(html.includes(ENV.DEPLOYMENT_ID));
  assert.ok(html.includes("Cloudflare Worker · SIN"));
});

test("/api/info returns runtime and location metadata", async () => {
  const response = await call("/api/info");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.app, "DeployDesk Demo App");
  assert.equal(body.status, "ok");
  assert.equal(body.version, "run-9.1");
  assert.equal(body.deployment_id, ENV.DEPLOYMENT_ID);
  assert.equal(body.runtime, "cloudflare-worker");
  assert.equal(body.location, "SIN");
  assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
});

test("/api/info works on the local Node path without Cloudflare metadata", async () => {
  const response = await call("/api/info", { meta: { runtime: "node-local" } });
  const body = await response.json();
  assert.equal(body.runtime, "node-local");
  assert.equal(body.location, null);
});

test("/api/ping returns a pong with the build version", async () => {
  const body = await (await call("/api/ping")).json();
  assert.equal(body.ok, true);
  assert.equal(body.message, "pong");
  assert.equal(body.version, "run-9.1");
  assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
});

test("/api/hello greets the supplied name safely and defaults when empty", async () => {
  const named = await (await call("/api/hello?name=%20%20Teacher%20%20")).json();
  assert.equal(named.ok, true);
  assert.equal(named.name, "Teacher");
  assert.equal(named.greeting, "Hello, Teacher! This response came from the live deployment.");

  const empty = await (await call("/api/hello?name=%20%20")).json();
  assert.equal(empty.name, "World");
  assert.equal(empty.greeting, "Hello, World! This response came from the live deployment.");

  const missing = await (await call("/api/hello")).json();
  assert.equal(missing.name, "World");
});

test("/api/hello strips control characters and caps name length at 40 characters", async () => {
  const control = await (await call("/api/hello?name=%00A%0AB%09C")).json();
  assert.equal(control.name, "A B C");

  const longName = "x".repeat(100);
  const capped = await (await call(`/api/hello?name=${longName}`)).json();
  assert.equal(capped.name.length, 40);
});

test("unknown paths and non-GET requests return 404 JSON", async () => {
  const missing = await call("/does-not-exist");
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: "not_found" });

  const post = await call("/health", { method: "POST" });
  assert.equal(post.status, 404);
  assert.deepEqual(await post.json(), { error: "not_found" });
});
