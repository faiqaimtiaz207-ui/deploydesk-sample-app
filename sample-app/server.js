import http from "node:http";
import { handleRequest } from "./app.js";

const port = Number(process.env.PORT || 8080);
const env = {
  APP_VERSION: process.env.APP_VERSION,
  DEPLOYMENT_ID: process.env.DEPLOYMENT_ID,
};

const server = http.createServer(async (request, response) => {
  try {
    const host = request.headers.host || `localhost:${port}`;
    const headers = new Headers();
    for (const [key, value] of Object.entries(request.headers)) {
      if (Array.isArray(value)) headers.set(key, value.join(", "));
      else if (value !== undefined) headers.set(key, value);
    }
    const webRequest = new Request(`http://${host}${request.url || "/"}`, {
      method: request.method || "GET",
      headers,
    });
    const webResponse = await handleRequest(webRequest, env, { runtime: "node-local" });
    response.writeHead(webResponse.status, Object.fromEntries(webResponse.headers.entries()));
    response.end(Buffer.from(await webResponse.arrayBuffer()));
  } catch (error) {
    console.error(error);
    if (!response.headersSent) {
      response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
    }
    response.end(JSON.stringify({ error: "internal_error" }));
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(
    `DeployDesk Demo App listening on http://localhost:${port}; version=${env.APP_VERSION || "local"}; deployment_id=${env.DEPLOYMENT_ID || "local"}`,
  );
});
