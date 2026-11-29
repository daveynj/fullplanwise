// @vitest-environment node
//
// The retry decision, provider preferences and log lines for OpenRouter calls.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mockPost = vi.hoisted(() => vi.fn());
vi.mock("axios", () => ({ default: { post: mockPost } }));

import {
  classifyGenerationError,
  getProviderOrder,
  logGenerationFail,
  logGenerationOk,
  postChatWithRetry,
  shouldRetryRequest,
  withProviderPrefs,
} from "./services/openrouter-request";

const timeout = { code: "ECONNABORTED", message: "timeout of 120000ms exceeded" };
const http = (status: number) => ({ response: { status }, message: `Request failed with status code ${status}` });

describe("classifyGenerationError", () => {
  it("names the error classes used in the log line", () => {
    expect(classifyGenerationError(timeout)).toBe("timeout");
    expect(classifyGenerationError(http(429))).toBe("http_429");
    expect(classifyGenerationError(http(503))).toBe("http_5xx");
    expect(classifyGenerationError(http(400))).toBe("other");
    expect(classifyGenerationError(new Error("JSON parsing failed even after attempted fixes"))).toBe("json");
    expect(classifyGenerationError(new Error("Invalid lesson structure: missing a title or sections"))).toBe("structure");
    expect(classifyGenerationError(new Error("boom"))).toBe("other");
  });
});

describe("shouldRetryRequest", () => {
  it("retries a timeout, a 429 and a 5xx once, and nothing else", () => {
    expect(shouldRetryRequest(timeout, 1, 2)).toBe(true);
    expect(shouldRetryRequest(http(429), 1, 2)).toBe(true);
    expect(shouldRetryRequest(http(500), 1, 2)).toBe(true);
    expect(shouldRetryRequest(http(401), 1, 2)).toBe(false);
    expect(shouldRetryRequest(http(400), 1, 2)).toBe(false);
    expect(shouldRetryRequest(new Error("JSON parse"), 1, 2)).toBe(false);
  });

  it("stops when the attempts are used up", () => {
    expect(shouldRetryRequest(timeout, 2, 2)).toBe(false);
  });
});

describe("provider preferences", () => {
  it("defaults to z-ai first with fallbacks allowed", () => {
    expect(withProviderPrefs({ model: "m" })).toEqual({ model: "m", provider: { order: ["z-ai"], allow_fallbacks: true } });
  });

  it("can be changed with OPENROUTER_PROVIDER_ORDER", () => {
    expect(getProviderOrder({ OPENROUTER_PROVIDER_ORDER: " novita , z-ai " } as any)).toEqual(["novita", "z-ai"]);
    expect(getProviderOrder({ OPENROUTER_PROVIDER_ORDER: " , " } as any)).toEqual(["z-ai"]);
    expect(getProviderOrder({} as any)).toEqual(["z-ai"]);
  });
});

describe("postChatWithRetry", () => {
  const sleep = vi.fn(async () => {});
  beforeEach(() => {
    mockPost.mockReset();
    sleep.mockClear();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("sends the provider preferences and a 120 s timeout", async () => {
    mockPost.mockResolvedValue({ data: {} });
    const { attempts } = await postChatWithRetry("url", { model: "m" }, { headers: {} }, sleep);
    expect(attempts).toBe(1);
    expect(mockPost).toHaveBeenCalledWith(
      "url",
      expect.objectContaining({ provider: { order: ["z-ai"], allow_fallbacks: true } }),
      expect.objectContaining({ timeout: 120000 }),
    );
  });

  it("retries once after a timeout and then succeeds", async () => {
    mockPost.mockRejectedValueOnce(timeout).mockResolvedValueOnce({ data: { provider: "Z.AI" } });
    const { attempts, response } = await postChatWithRetry("url", {}, { headers: {} }, sleep);
    expect(attempts).toBe(2);
    expect(response.data.provider).toBe("Z.AI");
    expect(sleep).toHaveBeenCalledTimes(1);
  });

  it("gives up after the second failure", async () => {
    mockPost.mockRejectedValue(http(503));
    await expect(postChatWithRetry("url", {}, { headers: {} }, sleep)).rejects.toMatchObject({ attempts: 2 });
    expect(mockPost).toHaveBeenCalledTimes(2);
  });

  it("does not retry a 401", async () => {
    mockPost.mockRejectedValue(http(401));
    await expect(postChatWithRetry("url", {}, { headers: {} }, sleep)).rejects.toBeTruthy();
    expect(mockPost).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });
});

describe("generation log lines", () => {
  it("writes one structured line for success and for failure", () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    logGenerationOk("z-ai/glm-5.3-flash", "Z.AI", 4200, 1);
    logGenerationFail("z-ai/glm-5.3-flash", undefined, 120000, 2, timeout);
    expect(log).toHaveBeenNthCalledWith(1, "[generation] ok model=z-ai/glm-5.3-flash provider=Z.AI ms=4200 attempts=1");
    expect(log).toHaveBeenNthCalledWith(2, "[generation] fail model=z-ai/glm-5.3-flash provider=unknown ms=120000 attempts=2 error_class=timeout");
    log.mockRestore();
  });
});
