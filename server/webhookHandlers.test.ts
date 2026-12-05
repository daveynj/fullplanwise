// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const syncProcessWebhook = vi.fn();
const handleSubscriptionWebhookEvent = vi.fn();

vi.mock("./stripeClient", () => ({
  getStripeSync: async () => ({ processWebhook: syncProcessWebhook }),
}));
vi.mock("./subscription-sync", () => ({
  handleSubscriptionWebhookEvent: (...args: unknown[]) => handleSubscriptionWebhookEvent(...args),
}));

import { WebhookHandlers } from "./webhookHandlers";

const body = (event: unknown) => Buffer.from(JSON.stringify(event), "utf8");

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  syncProcessWebhook.mockReset();
  handleSubscriptionWebhookEvent.mockReset();
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

describe("WebhookHandlers.processWebhook", () => {
  it("syncs a normal event and passes it to the subscription handler", async () => {
    syncProcessWebhook.mockResolvedValue(undefined);
    const event = {
      id: "evt_1",
      type: "customer.subscription.updated",
      data: { object: { id: "sub_1" } },
    };

    await expect(WebhookHandlers.processWebhook(body(event), "sig")).resolves.toBeUndefined();

    expect(syncProcessWebhook).toHaveBeenCalledTimes(1);
    expect(handleSubscriptionWebhookEvent).toHaveBeenCalledWith(event);
    expect(warn).not.toHaveBeenCalled();
  });

  it("skips an invoice.upcoming event with no invoice id instead of failing", async () => {
    syncProcessWebhook.mockRejectedValue(new Error("invoice has no id"));
    const event = {
      id: "evt_2",
      type: "invoice.upcoming",
      data: { object: { object: "invoice", customer: "cus_x" } },
    };

    await expect(WebhookHandlers.processWebhook(body(event), "sig")).resolves.toBeUndefined();

    expect(handleSubscriptionWebhookEvent).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
    const line = String(warn.mock.calls[0][0]);
    expect(line).toContain("invoice.upcoming");
    expect(line).toContain("evt_2");
    expect(line).not.toContain("cus_x");
  });

  it("still fails on a bad signature for an invoice.upcoming event", async () => {
    const err = Object.assign(new Error("No signatures found matching the expected signature"), {
      type: "StripeSignatureVerificationError",
    });
    syncProcessWebhook.mockRejectedValue(err);
    const event = { id: "evt_3", type: "invoice.upcoming", data: { object: {} } };

    await expect(WebhookHandlers.processWebhook(body(event), "bad")).rejects.toBe(err);
    expect(handleSubscriptionWebhookEvent).not.toHaveBeenCalled();
  });

  it("still fails on a signature error for a subscription event", async () => {
    const err = new Error("No signatures found matching the expected signature");
    syncProcessWebhook.mockRejectedValue(err);
    const event = {
      id: "evt_4",
      type: "customer.subscription.updated",
      data: { object: { id: "sub_1" } },
    };

    await expect(WebhookHandlers.processWebhook(body(event), "bad")).rejects.toBe(err);
    expect(handleSubscriptionWebhookEvent).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });

  it("still rejects a payload that is not a Buffer", async () => {
    await expect(
      WebhookHandlers.processWebhook({ type: "invoice.upcoming" } as any, "sig"),
    ).rejects.toThrow(/Payload must be a Buffer/);
    expect(syncProcessWebhook).not.toHaveBeenCalled();
  });
});
