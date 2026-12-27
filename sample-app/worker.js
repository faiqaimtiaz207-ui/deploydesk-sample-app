export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "GET" || !["/", "/health"].includes(url.pathname)) {
      return new Response(JSON.stringify({ error: "not_found" }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8" },
      });
    }

    const body = {
      status: "ok",
      version: env.APP_VERSION || "local",
      deployment_id: env.DEPLOYMENT_ID || "local",
    };
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: {
        "cache-control": "no-store",
        "content-type": "application/json; charset=utf-8",
      },
    });
  },
};
