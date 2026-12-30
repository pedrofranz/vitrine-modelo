import { createHash, timingSafeEqual } from "node:crypto";
import app from "./index.mjs";

const digest = (value) => createHash("sha256").update(value).digest();

function privateResponse(response) {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Robots-Tag", "noindex, noarchive");
  headers.set("Vary", [...new Set([...(headers.get("Vary") ?? "").split(",").map((value) => value.trim()).filter(Boolean), "Authorization"])].join(", "));
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request, env, context) {
    const password = env.DEMO_PASSWORD;
    if (typeof password !== "string" || password.length < 24) {
      return privateResponse(new Response("Demonstração indisponível", { status: 503 }));
    }

    const supplied = request.headers.get("Authorization") ?? "";
    const expected = `Basic ${btoa(`demo:${password}`)}`;
    if (!timingSafeEqual(digest(supplied), digest(expected))) {
      return privateResponse(new Response("Demonstração privada", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Vitrine - Demo privada", charset="UTF-8"' },
      }));
    }

    const clean = new Request(request);
    clean.headers.delete("Authorization");
    if (clean.method === "GET" || clean.method === "HEAD") {
      const asset = await env.ASSETS.fetch(clean);
      if (asset.status !== 404) return privateResponse(asset);
    }
    return privateResponse(await app.fetch(clean, env, context));
  },
};
