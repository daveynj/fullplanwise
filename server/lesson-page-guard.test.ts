// @vitest-environment node
//
// Guards the /lessons/:id route in server/routes.ts against soft 404s:
// - non-numeric ids, missing lessons and private (neither public nor shared)
//   lessons must return a real HTTP 404, never the SPA shell with 200;
// - public and link-shared lessons pass through to the page renderer;
// - a failed database lookup returns 503 + Retry-After (so crawlers retry
//   instead of indexing an empty page or dropping a real lesson).
//
// Heavy dependencies are mocked; the real route handlers run over HTTP
// against an ephemeral server. A sentinel handler registered after
// registerRoutes stands in for the prerender/SPA handler, so reaching it
// proves the guard called next().
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import type { Server } from "http";
vi.mock("./lesson-url-schema", () => ({ ensureLessonUrlSchema: vi.fn(async () => {}) }));

const mockStorage = vi.hoisted(() => ({
  getUser: vi.fn(),
  getLesson: vi.fn(),
  getLessonByPublicSlug: vi.fn(),
  getPublicLessonSummaries: vi.fn(),
  getPublicLessonsWithContent: vi.fn(async () => []),
  getAllBlogPosts: vi.fn(async () => ({ posts: [] })),
  updateLesson: vi.fn(),
}));

const mockLessonJobs = vi.hoisted(() => ({
  reserveGenerationJob: vi.fn(async () => ({ status: "reserved" })),
  spendCreditForJob: vi.fn(async () => true),
  releaseJobReservation: vi.fn(async () => {}),
  completeJobWithLesson: vi.fn(),
  settleJobError: vi.fn(async () => false),
  getPersistedJob: vi.fn(async () => null),
  startJobRecovery: vi.fn(),
  pruneOldJobs: vi.fn(async () => {}),
}));

vi.mock("./storage", () => ({ storage: mockStorage }));
vi.mock("./lesson-jobs", () => mockLessonJobs);
vi.mock("./auth", () => ({
  setupAuth: vi.fn(),
  hashPassword: vi.fn(),
}));
vi.mock("./db", () => ({
  db: {
    execute: vi.fn(async () => ({ rows: [] })),
    transaction: vi.fn(async (cb: (t: any) => Promise<unknown>) =>
      cb({ execute: vi.fn(async () => ({ rows: [{ id: 1 }] })) })),
  },
  pool: { end: vi.fn() },
}));
vi.mock("./services/openRouter", () => ({
  openRouterService: {},
  testOpenRouterConnection: vi.fn(async () => true),
}));
vi.mock("./services/mailchimp.service", () => ({ mailchimpService: {} }));
vi.mock("./services/image-generation.service", () => ({
  testImageGeneration: vi.fn(async () => true),
}));
vi.mock("./stripeClient", () => ({
  getUncachableStripeClient: vi.fn(async () => {
    throw new Error("stripe disabled in tests");
  }),
}));
vi.mock("./features", () => ({
  isFreeTrialActive: () => false,
  getFreeTrialEndDate: () => null,
}));

const PASSED_THROUGH = "PASSED_THROUGH_TO_RENDERER";

let server: Server;
let baseUrl: string;
let currentUserId: number | null = null;

beforeAll(async () => {
  const express = (await import("express")).default;
  const { registerRoutes } = await import("./routes");

  const app = express();
  app.use(express.json());
  // Visitors to public lesson pages are not signed in.
  app.use((req: any, _res, next) => {
    req.isAuthenticated = () => currentUserId !== null;
    req.user = currentUserId === null ? undefined : { id: currentUserId, isAdmin: false };
    next();
  });

  server = await registerRoutes(app);
  // Stand-in for the prerender / SPA shell handler that runs after the guard.
  app.get("/lessons/:id", (_req, res) => {
    res.status(200).type("html").send(PASSED_THROUGH);
  });
  app.get("/esl-lessons/:level/:slug", (_req, res) => {
    res.status(200).type("html").send(PASSED_THROUGH);
  });
  app.get("/esl-lessons/:level/topics/:tag", (_req, res) => {
    res.status(200).type("html").send(PASSED_THROUGH);
  });

  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("no port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((err) => (err ? reject(err) : resolve())),
  );
});

beforeEach(async () => {
  vi.clearAllMocks();
  const { clearConversationQuestionsCache } = await import("./conversation-questions");
  clearConversationQuestionsCache();
  mockStorage.getPublicLessonsWithContent.mockResolvedValue([]);
  currentUserId = null;
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("truthful sitemap dates", () => {
  it("uses only known content edit dates and does not write on page or sitemap views", async () => {
    const editedAt = new Date("2026-11-29T14:30:00Z");
    const base = { isPublic: true, cefrLevel: "B1", publicSlug: "travel-plans", publicLevel: "b1",
      createdAt: new Date("2025-01-01T00:00:00Z"), tags: ["travel"] };
    const edited = lesson({ ...base, contentModifiedAt: editedAt });
    const unknown = lesson({ ...base, id: 43, publicSlug: "unknown-date", contentModifiedAt: null });
    const invalid = lesson({ ...base, id: 44, publicSlug: "bad-date", contentModifiedAt: "invalid" });
    mockStorage.getPublicLessonSummaries.mockResolvedValue([edited, unknown, invalid]);
    mockStorage.getLessonByPublicSlug.mockResolvedValue(edited);
    const entry = (xml: string, path: string) =>
      xml.split("<url>").find((part) => part.includes(`<loc>https://planwiseesl.com${path}</loc>`));

    const first = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    expect(entry(first, "/esl-lessons/b1/travel-plans")).toContain("<lastmod>2026-11-29</lastmod>");
    expect(entry(first, "/esl-lessons/b1/unknown-date")).not.toContain("<lastmod>");
    expect(entry(first, "/esl-lessons/b1/bad-date")).not.toContain("<lastmod>");
    for (const path of ["/esl-lessons", "/esl-lessons/b1", "/esl-lessons/topics/travel", "/esl-lessons/b1/topics/travel"]) {
      expect(entry(first, path)).toBeDefined();
      expect(entry(first, path)).not.toContain("<lastmod>");
    }
    await fetch(`${baseUrl}/esl-lessons/b1/travel-plans`);
    const second = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    expect(second).toBe(first);
    expect(edited.contentModifiedAt).toBe(editedAt);
    expect(mockStorage.updateLesson).not.toHaveBeenCalled();
  });
});

const lesson = (overrides: Record<string, unknown>) => ({
  id: 42,
  title: "Travel Plans",
  isPublic: false,
  isShared: false,
  ...overrides,
});

describe("stable public lesson URLs", () => {
  const publicLesson = () => lesson({
    isPublic: true, cefrLevel: "B1", publicSlug: "travel-plans", publicLevel: "b1",
    topic: "PRIVATE student information", notes: "PRIVATE notes", studentId: 99,
  });

  it("permanently redirects old links, preserving tracking parameters", async () => {
    mockStorage.getLesson.mockResolvedValue(publicLesson());
    const response = await fetch(`${baseUrl}/lessons/42?ref=share`, { redirect: "manual" });
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/esl-lessons/b1/travel-plans?ref=share");
  });

  it("serves the stored URL even after a title and level change", async () => {
    mockStorage.getLessonByPublicSlug.mockResolvedValue({ ...publicLesson(), title: "New title", cefrLevel: "C2" });
    const response = await fetch(`${baseUrl}/esl-lessons/b1/travel-plans`);
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(PASSED_THROUGH);
  });

  it("redirects alternate levels to the one stored at publication", async () => {
    mockStorage.getLessonByPublicSlug.mockResolvedValue(publicLesson());
    const response = await fetch(`${baseUrl}/esl-lessons/b2/travel-plans?ref=share`, { redirect: "manual" });
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/esl-lessons/b1/travel-plans?ref=share");
  });

  it("does not reveal private fields through the slug API", async () => {
    mockStorage.getLessonByPublicSlug.mockResolvedValue(publicLesson());
    const response = await fetch(`${baseUrl}/api/public-lessons/travel-plans`);
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).toContain("Travel Plans");
    expect(body).not.toContain("PRIVATE");
    expect(JSON.parse(body).studentId).toBeNull();
  });

  it("returns 404 for private or missing slugs and their API", async () => {
    for (const record of [undefined, { ...publicLesson(), isPublic: false }]) {
      mockStorage.getLessonByPublicSlug.mockResolvedValue(record);
      await expectRealNotFound("/esl-lessons/b1/travel-plans");
      expect((await fetch(`${baseUrl}/api/public-lessons/travel-plans`)).status).toBe(404);
    }
  });

  it("keeps an unpublished but link-shared URL open and noindex", async () => {
    mockStorage.getLessonByPublicSlug.mockResolvedValue({ ...publicLesson(), isPublic: false, isShared: true });
    const response = await fetch(`${baseUrl}/esl-lessons/b1/travel-plans`);
    expect(response.status).toBe(200);
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
  });

  it("returns retryable 503 rather than a soft 404 on lookup failures", async () => {
    mockStorage.getLessonByPublicSlug.mockRejectedValueOnce(new Error("DB unavailable"));
    const response = await fetch(`${baseUrl}/esl-lessons/b1/travel-plans`);
    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBe("120");
  });

  it("uses only public slug URLs in the sitemap", async () => {
    mockStorage.getPublicLessonSummaries.mockResolvedValue([publicLesson()]);
    const response = await fetch(`${baseUrl}/sitemap.xml`);
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).toContain("https://planwiseesl.com/esl-lessons/b1/travel-plans");
    expect(body).not.toContain("/lessons/42");
    expect(body).not.toContain("PRIVATE");
  });

  it("leaves lessons whose original is on speakwithdave.com out of the sitemap", async () => {
    const { CROSS_DOMAIN_CANONICALS } = await import("@shared/cross-domain-canonical");
    const ids = Object.keys(CROSS_DOMAIN_CANONICALS).map(Number);
    expect(ids).toHaveLength(13);
    mockStorage.getPublicLessonSummaries.mockResolvedValue([
      publicLesson(),
      ...ids.map((id) => lesson({ id, isPublic: true, cefrLevel: "B2", publicSlug: `copy-${id}`, publicLevel: "b2" })),
    ]);
    const body = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    expect(body).toContain("https://planwiseesl.com/esl-lessons/b1/travel-plans");
    for (const id of ids) expect(body).not.toContain(`/esl-lessons/b2/copy-${id}<`);
    expect(body).not.toContain("speakwithdave.com");
  });

  it("excludes public lessons with empty sections (which serve noindex) from the sitemap", async () => {
    const full = {
      ...publicLesson(),
      content: { sections: [{ type: "reading", paragraphs: ["Maria booked a flight."] }] },
    };
    const empty = lesson({
      id: 99,
      title: "Empty Shell",
      isPublic: true,
      cefrLevel: "B1",
      publicSlug: "empty-shell",
      publicLevel: "b1",
      content: { sections: [] },
    });
    mockStorage.getPublicLessonSummaries.mockResolvedValue([full, empty]);
    mockStorage.getPublicLessonsWithContent.mockResolvedValue([full, empty]);

    const body = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    expect(body).toContain("https://planwiseesl.com/esl-lessons/b1/travel-plans");
    expect(body).not.toContain("https://planwiseesl.com/esl-lessons/b1/empty-shell");
  });
});

async function expectRealNotFound(path: string) {
  const res = await fetch(`${baseUrl}${path}`);
  const body = await res.text();
  expect(res.status).toBe(404);
  expect(body).not.toContain(PASSED_THROUGH);
  expect(body).toContain("noindex");
}

describe("GET /lessons/:id returns a real 404 for pages that do not exist", () => {
  it("404s a non-numeric id without touching the database", async () => {
    await expectRealNotFound("/lessons/abc");
    expect(mockStorage.getLesson).not.toHaveBeenCalled();
  });

  it("404s a mixed id like 12abc instead of reading it as lesson 12", async () => {
    await expectRealNotFound("/lessons/12abc");
    expect(mockStorage.getLesson).not.toHaveBeenCalled();
  });

  it("404s an id beyond the safe integer range", async () => {
    await expectRealNotFound(`/lessons/${"9".repeat(30)}`);
    expect(mockStorage.getLesson).not.toHaveBeenCalled();
  });

  it("404s a lesson id that does not exist", async () => {
    mockStorage.getLesson.mockResolvedValue(undefined);
    await expectRealNotFound("/lessons/99999999");
    expect(mockStorage.getLesson).toHaveBeenCalledWith(99999999);
  });

  it("404s a private lesson that is neither public nor shared", async () => {
    mockStorage.getLesson.mockResolvedValue(lesson({ isPublic: false, isShared: false }));
    await expectRealNotFound("/lessons/42");
  });
});

describe("GET /lessons/:id lets viewable lessons through", () => {
  it("the link returned by sharing opens that lesson for a logged-out visitor, without a homepage redirect", async () => {
    currentUserId = 7;
    mockStorage.getLesson.mockResolvedValue(lesson({ teacherId: 7 }));
    mockStorage.updateLesson.mockResolvedValue(lesson({ teacherId: 7, isShared: true }));
    const shared = await fetch(`${baseUrl}/api/lessons/42/share`, { method: "POST" });
    expect(shared.status).toBe(200);
    const { shareUrl } = await shared.json();
    expect(shareUrl).toBe("/lessons/42");
    expect(mockStorage.updateLesson).toHaveBeenCalledWith(42, { isShared: true });

    currentUserId = null;
    mockStorage.getLesson.mockResolvedValue(lesson({ teacherId: 7, isShared: true }));
    const page = await fetch(`${baseUrl}${shareUrl}`);
    expect(page.status).toBe(200);
    expect(page.redirected).toBe(false);
    expect(page.url).toBe(`${baseUrl}/lessons/42`);
    expect(await page.text()).toBe(PASSED_THROUGH);
  });

  it("passes a public lesson through to the page renderer", async () => {
    mockStorage.getLesson.mockResolvedValue(lesson({ isPublic: true }));
    const res = await fetch(`${baseUrl}/lessons/42`);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(PASSED_THROUGH);
    expect(mockStorage.getLesson).toHaveBeenCalledWith(42);
  });

  it("passes a lesson shared by link (not public) through to the page renderer", async () => {
    mockStorage.getLesson.mockResolvedValue(lesson({ isShared: true }));
    const res = await fetch(`${baseUrl}/lessons/42`);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(PASSED_THROUGH);
  });
});

describe("GET /lessons/:id/ with a trailing slash", () => {
  it("301-redirects to the canonical URL without the slash, keeping the query string", async () => {
    const res = await fetch(`${baseUrl}/lessons/42/?ref=chat&x=1`, { redirect: "manual" });
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("/lessons/42?ref=chat&x=1");
    expect(mockStorage.getLesson).not.toHaveBeenCalled();
  });

  it("redirects other known client routes too", async () => {
    const res = await fetch(`${baseUrl}/public-library/`, { redirect: "manual" });
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("/public-library");
  });

  it("serves a viewable lesson after following the redirect", async () => {
    mockStorage.getLesson.mockResolvedValue(lesson({ isPublic: true }));
    const res = await fetch(`${baseUrl}/lessons/42/`);
    expect(res.status).toBe(200);
    expect(res.url).toBe(`${baseUrl}/lessons/42`);
    expect(await res.text()).toBe(PASSED_THROUGH);
  });

  it("still returns a real 404 for a private lesson after the redirect", async () => {
    mockStorage.getLesson.mockResolvedValue(lesson({ isPublic: false, isShared: false }));
    await expectRealNotFound("/lessons/42/");
  });

  it("still returns a real 404 for a missing lesson after the redirect", async () => {
    mockStorage.getLesson.mockResolvedValue(undefined);
    await expectRealNotFound("/lessons/99999999/");
  });

  it("does not redirect unknown routes with a trailing slash", async () => {
    const res = await fetch(`${baseUrl}/no-such-page/`, { redirect: "manual" });
    expect(res.status).toBe(404);
  });
});

describe("GET /lessons/:id when the database fails", () => {
  it("returns 503 with Retry-After instead of a 200 shell or a 404", async () => {
    mockStorage.getLesson.mockRejectedValue(new Error("db down"));
    const res = await fetch(`${baseUrl}/lessons/42`);
    const body = await res.text();
    expect(res.status).toBe(503);
    expect(res.headers.get("retry-after")).toBe("120");
    expect(body).not.toContain(PASSED_THROUGH);
    expect(body).toContain("noindex");
  });
});

describe("GET /esl-lessons/topics/:tag (theme hubs)", () => {
  it("passes a real theme through to the renderer instead of treating it as a lesson slug", async () => {
    const res = await fetch(`${baseUrl}/esl-lessons/topics/holidays`);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(PASSED_THROUGH);
    expect(mockStorage.getLessonByPublicSlug).not.toHaveBeenCalled();
  });

  it("returns a real 404 for an unknown theme", async () => {
    const res = await fetch(`${baseUrl}/esl-lessons/topics/not-a-real-theme`);
    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain(PASSED_THROUGH);
  });

  it("serves a level-by-theme page only where the level and theme have enough lessons", async () => {
    const work = (id: number) => lesson({ id, isPublic: true, cefrLevel: "B1", publicSlug: `work-${id}`, publicLevel: "b1", tags: ["work"] });
    mockStorage.getPublicLessonSummaries.mockResolvedValue([work(1), work(2), work(3)]);
    const ok = await fetch(`${baseUrl}/esl-lessons/b1/topics/work`);
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe(PASSED_THROUGH);
    expect(mockStorage.getPublicLessonSummaries).toHaveBeenCalledWith("B1");
    expect(mockStorage.getLessonByPublicSlug).not.toHaveBeenCalled();

    mockStorage.getPublicLessonSummaries.mockResolvedValue([work(1), work(2)]);
    await expectRealNotFound("/esl-lessons/b1/topics/work");
    await expectRealNotFound("/esl-lessons/b1/topics/not-a-theme");
    await expectRealNotFound("/esl-lessons/b9/topics/work");
  });

  it("lists level-by-theme pages in the sitemap", async () => {
    const work = (id: number) => lesson({ id, isPublic: true, cefrLevel: "B1", publicSlug: `work-${id}`, publicLevel: "b1", tags: ["work"] });
    mockStorage.getPublicLessonSummaries.mockResolvedValue([work(1), work(2), work(3), lesson({ id: 9, isPublic: true, cefrLevel: "B1", publicSlug: "solo", publicLevel: "b1", tags: ["travel"] })]);
    const body = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    expect(body).toContain("https://planwiseesl.com/esl-lessons/b1/topics/work");
    expect(body).toContain("https://planwiseesl.com/esl-lessons/topics/travel");
    expect(body).not.toContain("/esl-lessons/b1/topics/travel");
  });

  it("still looks up lesson slugs under real CEFR levels, in either case", async () => {
    mockStorage.getLessonByPublicSlug.mockResolvedValue(null);
    const res = await fetch(`${baseUrl}/esl-lessons/B2/missing-lesson`);
    expect(res.status).toBe(404);
    expect(mockStorage.getLessonByPublicSlug).toHaveBeenCalledWith("missing-lesson");
  });
});
