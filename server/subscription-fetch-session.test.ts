// @vitest-environment node
//
// Subscription checkout session verification for POST /api/subscriptions/fetch-session.
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import type { Server } from "http";

vi.mock("./lesson-url-schema", () => ({ ensureLessonUrlSchema: vi.fn(async () => {}) }));

const USER_A = 5100;
const USER_B = 5200;

const mockStorage = {
  getUser: vi.fn(async (id: number) => ({ id, isAdmin: false, subscriptionTier: "free" })),
  getUserByStripeCustomerId: vi.fn(),
  updateUserStripeInfo: vi.fn(),
  updateUser: vi.fn(),
};

const retrieveSession = vi.fn();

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
  getUncachableStripeClient: vi.fn(async () => ({
    checkout: {
      sessions: {
        retrieve: retrieveSession,
      },
    },
  })),
}));
vi.mock("./features", () => ({ isFreeTrialActive: () => false, getFreeTrialEndDate: () => null }));
vi.mock("./mailchimp-plan-tags", () => ({ syncMailchimpPlanTagsForUsers: vi.fn(async () => {}) }));
vi.mock("./ga-measurement", () => ({ sendGaEvent: vi.fn(async () => {}) }));
vi.mock("./indexnow", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./indexnow")>()),
  notifyIndexNow: vi.fn(),
}));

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
    req.user = currentUserId === null ? undefined : { id: currentUserId, isAdmin: false };
    next();
  });
  server = await registerRoutes(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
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
  mockStorage.getUserByStripeCustomerId.mockResolvedValue(undefined);
  mockStorage.updateUserStripeInfo.mockImplementation(async (id: number, info: any) => ({ id, ...info }));
  mockStorage.updateUser.mockImplementation(async (id: number, data: any) => ({
    id,
    username: `user_${id}`,
    password: "hidden",
    ...data,
  }));
});

async function postFetchSession(userId: number | null, sessionId: string) {
  currentUserId = userId;
  const res = await fetch(`${baseUrl}/api/subscriptions/fetch-session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
  return { status: res.status, body: await res.json() };
}

describe("POST /api/subscriptions/fetch-session", () => {
  it("activates unlimited for the signed-in user's completed checkout session", async () => {
    retrieveSession.mockResolvedValue({
      id: "cs_test_own_complete",
      mode: "subscription",
      status: "complete",
      customer: "cus_user_a",
      subscription: "sub_user_a",
      metadata: { userId: String(USER_A), planId: "unlimited_monthly" },
    });

    const { status, body } = await postFetchSession(USER_A, "cs_test_own_complete");

    expect(status).toBe(200);
    expect(body.plan).toBe("unlimited");
    expect(body.user.subscriptionTier).toBe("unlimited");
    expect(mockStorage.updateUserStripeInfo).toHaveBeenCalledWith(USER_A, {
      stripeCustomerId: "cus_user_a",
      stripeSubscriptionId: "sub_user_a",
    });
    expect(mockStorage.updateUser).toHaveBeenCalledWith(USER_A, {
      subscriptionTier: "unlimited",
      subscriptionCancelAtPeriodEnd: false,
      subscriptionCurrentPeriodEnd: null,
    });
  });

  it("returns 409 and leaves the user unchanged for another user's session", async () => {
    retrieveSession.mockResolvedValue({
      id: "cs_test_other_user",
      mode: "subscription",
      status: "complete",
      customer: "cus_user_b",
      subscription: "sub_user_b",
      metadata: { userId: String(USER_B), planId: "unlimited_monthly" },
    });

    const { status } = await postFetchSession(USER_A, "cs_test_other_user");

    expect(status).toBe(409);
    expect(mockStorage.updateUserStripeInfo).not.toHaveBeenCalled();
    expect(mockStorage.updateUser).not.toHaveBeenCalled();
  });

  it("returns 409 and leaves the user unchanged for an open checkout session", async () => {
    retrieveSession.mockResolvedValue({
      id: "cs_test_open",
      mode: "subscription",
      status: "open",
      customer: "cus_user_a",
      subscription: null,
      metadata: { userId: String(USER_A), planId: "unlimited_monthly" },
    });

    const { status } = await postFetchSession(USER_A, "cs_test_open");

    expect(status).toBe(409);
    expect(mockStorage.updateUserStripeInfo).not.toHaveBeenCalled();
    expect(mockStorage.updateUser).not.toHaveBeenCalled();
  });

  it("returns ok when the same user reloads with a customer already linked to their account", async () => {
    mockStorage.getUserByStripeCustomerId.mockResolvedValue({
      id: USER_A,
      stripeCustomerId: "cus_user_a",
      subscriptionTier: "unlimited",
    });
    retrieveSession.mockResolvedValue({
      id: "cs_test_reload",
      mode: "subscription",
      status: "complete",
      customer: "cus_user_a",
      subscription: "sub_user_a",
      metadata: { userId: String(USER_A), planId: "unlimited_monthly" },
    });

    const { status, body } = await postFetchSession(USER_A, "cs_test_reload");

    expect(status).toBe(200);
    expect(body.plan).toBe("unlimited");
    expect(mockStorage.getUserByStripeCustomerId).toHaveBeenCalledWith("cus_user_a");
  });

  it("returns 409 and leaves the user unchanged when the customer is linked to another user", async () => {
    mockStorage.getUserByStripeCustomerId.mockResolvedValue({
      id: USER_B,
      stripeCustomerId: "cus_linked_to_b",
      subscriptionTier: "unlimited",
    });
    retrieveSession.mockResolvedValue({
      id: "cs_test_linked_customer",
      mode: "subscription",
      status: "complete",
      customer: "cus_linked_to_b",
      subscription: "sub_linked_to_b",
      metadata: { userId: String(USER_A), planId: "unlimited_monthly" },
    });

    const { status } = await postFetchSession(USER_A, "cs_test_linked_customer");

    expect(status).toBe(409);
    expect(mockStorage.getUserByStripeCustomerId).toHaveBeenCalledWith("cus_linked_to_b");
    expect(mockStorage.updateUserStripeInfo).not.toHaveBeenCalled();
    expect(mockStorage.updateUser).not.toHaveBeenCalled();
  });
});
