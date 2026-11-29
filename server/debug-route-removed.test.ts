// @vitest-environment node
//
// The old public diagnostic route /api/debug/env-keys must stay gone.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import type { Server } from "http";
vi.mock("./lesson-url-schema", () => ({ ensureLessonUrlSchema: vi.fn(async () => {}) }));
vi.mock("./storage", () => ({ storage: new Proxy({}, { get: () => vi.fn(async () => undefined) }) }));
vi.mock("./auth", () => ({ setupAuth: vi.fn(), hashPassword: vi.fn(), comparePasswords: vi.fn() }));
vi.mock("./db", () => ({
  db: { execute: vi.fn(async () => ({ rows: [] })), transaction: vi.fn() },
  pool: { query: vi.fn(), end: vi.fn(), connect: vi.fn() },
}));
vi.mock("./services/mailchimp.service", () => ({ mailchimpService: {} }));
vi.mock("./services/openRouter", () => ({ testOpenRouterConnection: vi.fn(), openRouterService: {} }));
vi.mock("./services/image-generation.service", () => ({ testImageGeneration: vi.fn() }));
vi.mock("./features", () => ({ isFreeTrialActive: () => false, getFreeTrialEndDate: () => null }));

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const express = (await import("express")).default;
  const { registerRoutes } = await import("./routes");
  const app = express();
  app.use(express.json());
  server = await registerRoutes(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("no port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
});

describe("GET /api/debug/env-keys", () => {
  it("is not served any more", async () => {
    const res = await fetch(`${baseUrl}/api/debug/env-keys`);
    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain("DATABASE_URL");
  });
});
