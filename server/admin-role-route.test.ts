// @vitest-environment node
//
// POST /api/admin/set-admin-status is admin-only, for every username.
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import type { Server } from "http";
vi.mock("./lesson-url-schema", () => ({ ensureLessonUrlSchema: vi.fn(async () => {}) }));

const TEACHER_ID = 5100;
const ADMIN_ID = 5200;
const TARGET_ID = 5300;

const mockStorage = {
  getUser: vi.fn(async (id: number) => ({ id, isAdmin: id === ADMIN_ID })),
  getUserByUsername: vi.fn(async (username: string) => ({ id: TARGET_ID, username, isAdmin: false })),
  updateUserAdminStatus: vi.fn(async (id: number, isAdmin: boolean) => ({
    id,
    username: "target",
    isAdmin,
    password: "stored-hash",
  })),
};

vi.mock("./storage", () => ({ storage: mockStorage }));
vi.mock("./lesson-jobs", () => ({
  recordJobStartOrRefund: vi.fn(),
  completeJobWithLesson: vi.fn(),
  settleJobError: vi.fn(),
  getPersistedJob: vi.fn(),
  startJobRecovery: vi.fn(),
  pruneOldJobs: vi.fn(async () => {}),
}));
vi.mock("./auth", () => ({ setupAuth: vi.fn(), hashPassword: vi.fn() }));
vi.mock("./db", () => ({
  db: { execute: vi.fn(async () => ({ rows: [] })), transaction: vi.fn() },
  pool: { end: vi.fn() },
}));
vi.mock("./services/openRouter", () => ({
  openRouterService: {},
  testOpenRouterConnection: vi.fn(async () => true),
}));
vi.mock("./services/mailchimp.service", () => ({ mailchimpService: {} }));
vi.mock("./services/image-generation.service", () => ({ testImageGeneration: vi.fn(async () => true) }));
vi.mock("./stripeClient", () => ({
  getUncachableStripeClient: vi.fn(async () => {
    throw new Error("stripe disabled in tests");
  }),
}));
vi.mock("./features", () => ({ isFreeTrialActive: () => false, getFreeTrialEndDate: () => null }));

let server: Server;
let baseUrl: string;
let currentUserId: number | null = null;

beforeAll(async () => {
  const express = (await import("express")).default;
  const { registerRoutes } = await import("./routes");
  const app = express();
  app.use(express.json());
  app.use((req: any, _res, next) => {
    req.isAuthenticated = () => currentUserId !== null;
    req.user = currentUserId === null ? undefined : { id: currentUserId, isAdmin: currentUserId === ADMIN_ID };
    next();
  });
  server = await registerRoutes(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("no port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  currentUserId = null;
});

const setAdminStatus = (body: unknown) =>
  fetch(`${baseUrl}/api/admin/set-admin-status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("POST /api/admin/set-admin-status", () => {
  it("returns 401 when nobody is signed in", async () => {
    const res = await setAdminStatus({ username: "dave j", isAdmin: true });
    expect(res.status).toBe(401);
    expect(mockStorage.updateUserAdminStatus).not.toHaveBeenCalled();
  });

  it.each([
    { username: "dave j", isAdmin: true },
    { username: "Dave J", isAdmin: true },
    { username: "someone else", isAdmin: true },
    { username: "someone else", isAdmin: false },
  ])("returns 403 to a teacher who is not an admin ($username, $isAdmin)", async (body) => {
    currentUserId = TEACHER_ID;
    const res = await setAdminStatus(body);
    expect(res.status).toBe(403);
    expect(mockStorage.getUserByUsername).not.toHaveBeenCalled();
    expect(mockStorage.updateUserAdminStatus).not.toHaveBeenCalled();
  });

  it("returns 403 to a teacher who is not an admin even when the body is invalid", async () => {
    currentUserId = TEACHER_ID;
    const res = await setAdminStatus({ username: "Dave J" });
    expect(res.status).toBe(403);
    expect(mockStorage.updateUserAdminStatus).not.toHaveBeenCalled();
  });

  it("lets an admin change another account's admin status", async () => {
    currentUserId = ADMIN_ID;
    const res = await setAdminStatus({ username: "Dave J", isAdmin: true });
    expect(res.status).toBe(200);
    expect(mockStorage.getUserByUsername).toHaveBeenCalledWith("Dave J");
    expect(mockStorage.updateUserAdminStatus).toHaveBeenCalledTimes(1);
    expect(mockStorage.updateUserAdminStatus).toHaveBeenCalledWith(TARGET_ID, true);
    const json = await res.json();
    expect(json).toMatchObject({ id: TARGET_ID, isAdmin: true });
    expect(json).not.toHaveProperty("password");
  });

  it("returns 404 to an admin when the username does not exist", async () => {
    currentUserId = ADMIN_ID;
    mockStorage.getUserByUsername.mockResolvedValueOnce(undefined as any);
    const res = await setAdminStatus({ username: "nobody", isAdmin: true });
    expect(res.status).toBe(404);
    expect(mockStorage.updateUserAdminStatus).not.toHaveBeenCalled();
  });

  it("returns 400 to an admin when the body is invalid", async () => {
    currentUserId = ADMIN_ID;
    const res = await setAdminStatus({ username: "Dave J", isAdmin: "yes" });
    expect(res.status).toBe(400);
    expect(mockStorage.updateUserAdminStatus).not.toHaveBeenCalled();
  });
});
