// @vitest-environment node
import express from "express";
import { request as httpRequest, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { redirectWwwPages } from "./canonical-host";

let server: Server;
let origin: string;
beforeAll(async () => {
  const app = express();
  app.set("trust proxy", 1);
  app.use(redirectWwwPages);
  // This raw handler stands in for a webhook without touching Stripe or a DB.
  app.post("/api/stripe/webhook", express.raw({ type: "*/*" }), (req, res) => {
    res.json({ raw: req.body.toString(), signature: req.get("stripe-signature") });
  });
  app.use((_req, res) => res.status(200).send("unchanged"));
  server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

function request(
  path: string, host = "www.planwiseesl.com", method = "GET",
  headers: Record<string, string> = {}, body?: string,
): Promise<Response> {
  // This Node runtime's fetch silently replaces a custom Host with the URL's
  // hostname. Use node:http so these are real Host-based HTTP integration tests.
  return new Promise((resolve, reject) => {
    const req = httpRequest(`${origin}${path}`, { method, headers: { Host: host, ...headers } }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
      res.on("error", reject);
      res.on("end", () => {
        const responseHeaders = new Headers();
        for (const [name, value] of Object.entries(res.headers)) {
          for (const part of Array.isArray(value) ? value : value === undefined ? [] : [value]) {
            responseHeaders.append(name, part);
          }
        }
        resolve(new Response(method === "HEAD" ? null : Buffer.concat(chunks), {
          status: res.statusCode, headers: responseHeaders,
        }));
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}

describe("permanent www page redirect", () => {
  it.each([
    "/",
    "/esl-lessons",
    "/esl-lessons/c1/winter-sleep?utm_source=bing&tag=health%2Fsleep&tag=work+life",
    "/esl-lessons/b2/topics/travel/",
    "/guides/how-to-plan-an-esl-conversation-lesson",
    "/s/example-code?lesson=42",
    "/subscription-success?session_id=cs_test&plan=unlimited_monthly",
    "/robots.txt",
    "/sitemap.xml",
    "//other.example/lesson?x=1",
    "/lesson?next=https%3A%2F%2Fother.example%2F&value=%0D%0A",
  ])("keeps the full path/query for %s", async (path) => {
    const res = await request(path);
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe(`https://planwiseesl.com${path}`);
    expect(new URL(res.headers.get("location")!).hostname).toBe("planwiseesl.com");
    expect(res.headers.has("set-cookie")).toBe(false);
  });

  it("redirects HEAD without a response body", async () => {
    const res = await request("/esl-lessons?level=b2", undefined, "HEAD");
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://planwiseesl.com/esl-lessons?level=b2");
    expect(await res.text()).toBe("");
  });

  it.each(["WWW.PlanWiseESL.com", "www.planwiseesl.com:443", "www.planwiseesl.com."])(
    "accepts the equivalent www Host %s", async (host) => {
      expect((await request("/esl-lessons", host)).status).toBe(308);
    },
  );

  it.each([
    "planwiseesl.com", "planwiseesl.com:443", "Daves-lesson-gen.replit.app",
    "test.replit.dev", "localhost:5000", "www.planwiseesl.com.evil.example",
    "www.planwiseesl.com@evil.example", "other.example",
  ])("does not redirect the main site, preview, origin or unrelated Host %s", async (host) => {
    const res = await request("/esl-lessons?ref=test", host);
    expect(res.status).toBe(200);
    expect(res.headers.has("location")).toBe(false);
  });

  it("cannot be triggered by forged forwarding headers", async () => {
    const res = await request("/esl-lessons", "planwiseesl.com", "GET", {
      "X-Forwarded-Host": "www.planwiseesl.com", Forwarded: "host=www.planwiseesl.com",
    });
    expect(res.status).toBe(200);
  });

  it("cannot have its destination changed by forwarding headers", async () => {
    const res = await request("/esl-lessons", undefined, "GET", {
      "X-Forwarded-Host": "evil.example", "X-Forwarded-Proto": "http",
    });
    expect(res.headers.get("location")).toBe("https://planwiseesl.com/esl-lessons");
  });

  it.each(["/api/user", "/api", "/api/public-lesson-index", "/API/stripe/webhook"])(
    "leaves API requests untouched: %s", async (path) => {
      const res = await request(path);
      expect(res.status).toBe(200);
      expect(res.headers.has("location")).toBe(false);
    },
  );

  it.each(["POST", "PUT", "PATCH", "DELETE", "OPTIONS"])(
    "leaves %s requests untouched", async (method) => {
      expect((await request("/auth?return=/dashboard", undefined, method)).status).toBe(200);
    },
  );

  it("preserves raw webhook bytes and signatures without redirecting", async () => {
    const raw = '{"type":"synthetic.test", "utf8":"café"}';
    const res = await request("/api/stripe/webhook", undefined, "POST", {
      "Content-Type": "application/json", "stripe-signature": "test-only",
    }, raw);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ raw, signature: "test-only" });
  });

  it("is wired before static files, sessions and route initialization", () => {
    const source = readFileSync(new URL("./index.ts", import.meta.url), "utf8");
    const installed = source.indexOf("app.use(redirectWwwPages)");
    expect(installed).toBeGreaterThan(-1);
    expect(installed).toBeLessThan(source.indexOf("app.post("));
    expect(installed).toBeLessThan(source.indexOf("app.use(express.static("));
    expect(installed).toBeLessThan(source.indexOf("await registerRoutes(app)"));
  });
});
