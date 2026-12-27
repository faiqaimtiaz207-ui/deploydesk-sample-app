"use strict";

const http = require("node:http");

const version = process.env.APP_VERSION || "local";
const deploymentId = process.env.DEPLOYMENT_ID || "local";
const port = Number(process.env.PORT || 8080);

const server = http.createServer((request, response) => {
  if (request.method !== "GET" || !["/", "/health"].includes(request.url)) {
    response.writeHead(404, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ error: "not_found" }));
    return;
  }

  const body = {
    status: "ok",
    version,
    deployment_id: deploymentId,
  };
  response.writeHead(200, {
    "cache-control": "no-store",
    "content-type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(body));
});

server.listen(port, "0.0.0.0", () => {
  console.log(`sample app listening on port ${port}; version=${version}; deployment_id=${deploymentId}`);
});
