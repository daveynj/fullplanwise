import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  user: { id: 1, subscriptionTier: "free" } as any,
  toast: vi.fn(),
  trackEvent: vi.fn(),
  invalidateQueries: vi.fn(),
}));

vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ user: mocks.user }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: mocks.trackEvent }));
vi.mock("@/lib/queryClient", () => ({
  queryClient: { invalidateQueries: mocks.invalidateQueries },
}));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("@/components/layout/header", () => ({ Header: () => null }));

import SubscriptionSuccessPage from "./subscription-success-page";

beforeEach(() => {
  mocks.user = { id: 1, subscriptionTier: "free" };
  mocks.toast.mockReset();
  mocks.trackEvent.mockReset();
  mocks.invalidateQueries.mockReset();
  window.history.pushState({}, "", "/subscription-success?session_id=cs_test_123");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("SubscriptionSuccessPage", () => {
  it("shows confirmation when fetch-session returns ok", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ plan: "unlimited" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(createElement(SubscriptionSuccessPage));

    await waitFor(() => {
      expect(screen.getByText("Subscription Activated!")).toBeTruthy();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(mocks.trackEvent).toHaveBeenCalledWith(
      "purchase",
      expect.objectContaining({ transaction_id: "cs_test_123" }),
    );
  });

  it("shows confirmation when fetch-session is non-ok but /api/user already has unlimited tier", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ message: "Subscriptions are disabled during the free trial period." }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: 1, subscriptionTier: "unlimited" }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(createElement(SubscriptionSuccessPage));

    await waitFor(() => {
      expect(screen.getByText("Subscription Activated!")).toBeTruthy();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toBe("/api/user");
    expect(screen.queryByText("We Couldn't Confirm This Subscription")).toBeNull();
  });

  it("shows the pending message on 403 when tier is not yet unlimited, and Check again refetches /api/user", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ message: "Subscriptions are disabled during the free trial period." }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: 1, subscriptionTier: "free" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: 1, subscriptionTier: "unlimited" }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(createElement(SubscriptionSuccessPage));

    await waitFor(() => {
      expect(
        screen.getByText("Payment received. Your access is being set up and will appear shortly."),
      ).toBeTruthy();
    });
    expect(screen.queryByText("We Couldn't Confirm This Subscription")).toBeNull();
    expect(screen.queryByText("Subscription Activated!")).toBeNull();
    expect(screen.getByRole("link", { name: /Back to Dashboard/i }).getAttribute("href")).toBe("/");

    fireEvent.click(screen.getByRole("button", { name: /Check again/i }));

    await waitFor(() => {
      expect(screen.getByText("Subscription Activated!")).toBeTruthy();
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2][0]).toBe("/api/user");
  });

  it("shows the unconfirmed message with a link back to the dashboard when fetch-session returns 409", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({ message: "Checkout session cannot be applied to this account" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: 1, subscriptionTier: "free" }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(createElement(SubscriptionSuccessPage));

    await waitFor(() => {
      expect(screen.getByText("We Couldn't Confirm This Subscription")).toBeTruthy();
    });
    expect(screen.queryByText("Subscription Activated!")).toBeNull();
    expect(
      screen.queryByText("Payment received. Your access is being set up and will appear shortly."),
    ).toBeNull();
    expect(screen.getByRole("link", { name: /Back to Dashboard/i }).getAttribute("href")).toBe("/");
    expect(mocks.trackEvent).not.toHaveBeenCalled();
  });

  it("shows the unconfirmed message with a link back to the dashboard when no session_id is present", async () => {
    window.history.pushState({}, "", "/subscription-success");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(createElement(SubscriptionSuccessPage));

    expect(screen.getByText("We Couldn't Confirm This Subscription")).toBeTruthy();
    expect(screen.queryByText("Subscription Activated!")).toBeNull();
    expect(screen.getByRole("link", { name: /Back to Dashboard/i }).getAttribute("href")).toBe("/");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
