// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import express from "express";
import type { AddressInfo } from "net";
import type { Server } from "http";
import { ClassStageStore, IpRateLimiter, parseStageReport, registerClassStageRoutes, type ClassStageLesson } from "./class-stage";

describe("parseStageReport", () => {
  it("accepts a stage the class screen reports", () => {
    expect(parseStageReport({ id: "reading", label: "Reading", index: 2, total: 5 }, 1000)).toEqual({
      id: "reading", label: "Reading", index: 2, total: 5, at: 1000,
    });
  });

  it("rejects malformed reports", () => {
    expect(parseStageReport(null)).toBeNull();
    expect(parseStageReport({ id: "<script>", label: "x", index: 0, total: 1 })).toBeNull();
    expect(parseStageReport({ id: "reading", label: "", index: 0, total: 1 })).toBeNull();
    expect(parseStageReport({ id: "reading", label: "x".repeat(81), index: 0, total: 1 })).toBeNull();
    expect(parseStageReport({ id: "reading", label: "Reading", index: 5, total: 5 })).toBeNull();
    expect(parseStageReport({ id: "reading", label: "Reading", index: -1, total: 5 })).toBeNull();
  });
});

describe("ClassStageStore", () => {
  it("keeps only the most recently updated lessons", () => {
    const store = new ClassStageStore(2);
    const s = (id: string) => ({ id, label: id, index: 0, total: 1, at: 0 });
    store.set(1, s("a"));
    store.set(2, s("b"));
    store.set(1, s("c")); // lesson 1 is now the most recent
    store.set(3, s("d")); // evicts lesson 2
    expect(store.get(2)).toBeNull();
    expect(store.get(1)?.id).toBe("c");
    expect(store.get(3)?.id).toBe("d");
    expect(store.size).toBe(2);
  });
});

describe("class stage routes", () => {
  const lessons: Record<number, ClassStageLesson> = {
    1: { teacherId: 10, isShared: true },
    2: { teacherId: 10, isShared: false, isPublic: false },
  };
  let server: Server;
  let base = "";
  let signedInAs: { id: number; isAdmin?: boolean } | null = null;

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    app.use((req: any, _res, next) => {
      req.user = signedInAs ?? undefined;
      req.isAuthenticated = () => !!signedInAs;
      next();
    });
    registerClassStageRoutes(app, {
      getLesson: async (id) => lessons[id],
      ensureAuthenticated: (req: any, res, next) => (req.isAuthenticated() ? next() : res.status(401).json({ message: "Unauthorized" })),
      parseId: (raw) => (/^\d+$/.test(raw) ? Number(raw) : null),
    });
    server = app.listen(0);
    await new Promise((r) => server.once("listening", r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));

  const post = (id: number, body: unknown) =>
    fetch(`${base}/api/class/${id}/stage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  it("lets a signed-out student report the stage of a shared lesson, and the owner read it", async () => {
    signedInAs = null;
    expect((await post(1, { id: "discussion", label: "Discussion", index: 4, total: 5 })).status).toBe(204);

    signedInAs = { id: 10 };
    const res = await fetch(`${base}/api/class/1/stage`);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    const body = await res.json();
    expect(body.stage).toMatchObject({ id: "discussion", index: 4, total: 5 });
  });

  it("refuses reports for private, unshared lessons from anyone but the owner", async () => {
    signedInAs = null;
    expect((await post(2, { id: "reading", label: "Reading", index: 0, total: 3 })).status).toBe(404);
    signedInAs = { id: 10 };
    expect((await post(2, { id: "reading", label: "Reading", index: 0, total: 3 })).status).toBe(204);
  });

  it("only the owner (or an admin) can read the stage", async () => {
    signedInAs = null;
    expect((await fetch(`${base}/api/class/1/stage`)).status).toBe(401);
    signedInAs = { id: 99 };
    expect((await fetch(`${base}/api/class/1/stage`)).status).toBe(404);
    signedInAs = { id: 99, isAdmin: true };
    expect((await fetch(`${base}/api/class/1/stage`)).status).toBe(200);
  });

  it("rejects bad input", async () => {
    signedInAs = null;
    expect((await post(1, { id: "reading" })).status).toBe(400);
    expect((await post(999, { id: "reading", label: "Reading", index: 0, total: 1 })).status).toBe(404);
  });
});

describe("IpRateLimiter", () => {
  it("allows a set number of reports per address each minute", () => {
    const limiter = new IpRateLimiter(2, 60_000);
    expect(limiter.allow("1.1.1.1", 0)).toBe(true);
    expect(limiter.allow("1.1.1.1", 10)).toBe(true);
    expect(limiter.allow("1.1.1.1", 20)).toBe(false);
    expect(limiter.allow("2.2.2.2", 20)).toBe(true); // another address
    expect(limiter.allow("1.1.1.1", 60_000)).toBe(true); // a new minute
  });

  it("forgets the oldest addresses first", () => {
    const limiter = new IpRateLimiter(1, 60_000, 2);
    limiter.allow("a", 0);
    limiter.allow("b", 0);
    limiter.allow("c", 0); // drops "a"
    expect(limiter.allow("a", 1)).toBe(true);
    expect(limiter.allow("c", 1)).toBe(false);
  });
});

describe("class stage routes: limits and saved class events", () => {
  let server: Server;
  let base = "";
  const recordStage = vi.fn();

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    app.use((req: any, _res, next) => {
      req.isAuthenticated = () => false;
      next();
    });
    registerClassStageRoutes(app, {
      getLesson: async (id) => (id === 1 ? { teacherId: 10, isShared: true } : undefined),
      ensureAuthenticated: (_req, res) => res.status(401).end(),
      parseId: (raw) => (/^\d+$/.test(raw) ? Number(raw) : null),
      limiter: new IpRateLimiter(3, 60_000),
      recordStage,
    });
    server = app.listen(0);
    await new Promise((r) => server.once("listening", r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));

  const post = (id: number, body: unknown) =>
    fetch(`${base}/api/class/${id}/stage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  it("saves accepted stages only, then refuses an address that reports too often", async () => {
    expect((await post(1, { id: "overview", label: "Overview", index: 0, total: 3 })).status).toBe(204);
    expect((await post(999, { id: "overview", label: "Overview", index: 0, total: 3 })).status).toBe(404);
    expect((await post(1, { id: "discussion", label: "Discussion", index: 2, total: 3 })).status).toBe(204);
    expect(recordStage).toHaveBeenCalledTimes(2);
    expect(recordStage).toHaveBeenNthCalledWith(1, 1, expect.objectContaining({ id: "overview", index: 0, total: 3 }));
    expect(recordStage).toHaveBeenNthCalledWith(2, 1, expect.objectContaining({ id: "discussion", index: 2, total: 3 }));

    expect((await post(1, { id: "discussion", label: "Discussion", index: 2, total: 3 })).status).toBe(429);
    expect(recordStage).toHaveBeenCalledTimes(2);
  });
});
