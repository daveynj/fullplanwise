// @vitest-environment node
//
// A model reply with no title or sections, or a content-policy error, must make
// generation throw, so the job fails and the credit refund runs. It must never
// come back as a placeholder "Content Error" lesson that gets saved.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mockPost = vi.hoisted(() => vi.fn());
vi.mock("axios", () => ({ default: { post: mockPost } }));
vi.mock("./services/replicate.service", () => ({ replicateService: {} }));
vi.mock("./services/image-storage", () => ({ uploadLessonImage: vi.fn() }));

import { OpenRouterService } from "./services/openRouter";

const params: any = { topic: "travel", cefrLevel: "B1", components: ["vocabulary"] };
const reply = (content: string) => ({ status: 200, data: { choices: [{ message: { content } }] } });

describe("generateLesson never returns an error lesson", () => {
  beforeEach(() => {
    mockPost.mockReset();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("throws when the reply parses but has no title or sections", async () => {
    mockPost.mockResolvedValue(reply(JSON.stringify({ hello: "world" })));
    const service = new OpenRouterService("key");
    await expect(service.generateLesson(params)).rejects.toThrow(/missing a title or sections/);
  });

  it("throws when sections is not an array", async () => {
    mockPost.mockResolvedValue(reply(JSON.stringify({ title: "T", sections: "nope" })));
    const service = new OpenRouterService("key");
    await expect(service.generateLesson(params)).rejects.toThrow();
  });

  it("throws on a content-policy error instead of returning a placeholder", async () => {
    mockPost.mockRejectedValue(new Error("Request blocked by content policy"));
    const service = new OpenRouterService("key");
    await expect(service.generateLesson(params)).rejects.toThrow(/content policy/);
  });
});
