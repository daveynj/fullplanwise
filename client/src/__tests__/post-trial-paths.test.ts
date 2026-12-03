/**
 * Post-trial subscribe paths, FOUNDER offer visibility during a personal trial,
 * and named teaching audiences on the subscription page.
 */
import { describe, it, expect, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent } from "@testing-library/react";
import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const trialState = vi.hoisted(() => ({
  value: {
    isSubscriber: false,
    isInTrial: false,
    isPersonalTrial: false,
    isGlobalTrial: false,
    trialDaysRemaining: 0,
    trialExpiresAt: null as Date | null,
    freeEndsAt: null as Date | null,
    freeCreditsRemaining: 0,
    freePeriodEnded: true,
    canGenerateLessons: false,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  },
}));

const authState = vi.hoisted(() => ({
  user: { id: 1, isAdmin: false, subscriptionTier: "free" } as any,
}));

vi.mock("@/hooks/use-trial-status", () => ({
  useTrialStatus: () => trialState.value,
}));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ user: authState.user }),
}));
vi.mock("@/lib/queryClient", () => ({
  apiRequest: vi.fn(),
  queryClient: { invalidateQueries: vi.fn(async () => {}) },
}));
vi.mock("@/lib/analytics", () => ({
  trackEvent: vi.fn(),
  trackEventThen: vi.fn((_e: string, _p: unknown, done: () => void) => done()),
}));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("@/components/layout/header", () => ({ Header: () => null }));

import { LessonForm } from "@/components/lesson/lesson-form";
import { TrialStatusBanner } from "@/pages/dashboard-page";
import BuyCreditsPage from "@/pages/buy-credits-page";
import LessonGeneratorPage from "@/pages/lesson-generator-page";

function withQueryClient(node: ReturnType<typeof h>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, queryFn: async () => [] } } });
  return render(h(QueryClientProvider, { client }, node));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  trialState.value = {
    isSubscriber: false,
    isInTrial: false,
    isPersonalTrial: false,
    isGlobalTrial: false,
    trialDaysRemaining: 0,
    trialExpiresAt: null,
    freeEndsAt: null,
    freeCreditsRemaining: 0,
    freePeriodEnded: true,
    canGenerateLessons: false,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  };
  authState.user = { id: 1, isAdmin: false, subscriptionTier: "free" };
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("LessonForm when free time has ended", () => {
  it("opens the upgrade handler instead of disabling the button, and links to /buy-credits", () => {
    const onSubmit = vi.fn();
    const onUpgradeRequired = vi.fn();
    withQueryClient(h(LessonForm, { students: [], onSubmit, onUpgradeRequired }));

    const button = screen.getByRole("button", { name: "Make the lesson" }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    fireEvent.click(button);

    expect(onUpgradeRequired).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();

    const note = screen.getByTestId("free-time-ended-note");
    const link = note.querySelector("a");
    expect(link?.getAttribute("href")).toBe("/buy-credits");
  });

  it("links the main CTA straight to /buy-credits when no upgrade handler is supplied", () => {
    withQueryClient(h(LessonForm, { students: [], onSubmit: vi.fn() }));
    const cta = screen.getByRole("link", { name: "Subscribe to keep making lessons" });
    expect(cta.getAttribute("href")).toBe("/buy-credits");
  });

  it("does not flash the ended message while trial status is still loading", () => {
    trialState.value = { ...trialState.value, isLoading: true, canGenerateLessons: false };
    withQueryClient(h(LessonForm, { students: [], onSubmit: vi.fn(), onUpgradeRequired: vi.fn() }));
    expect(screen.queryByTestId("free-time-ended-note")).toBeNull();
  });
});

describe("TrialStatusBanner FOUNDER offer visibility", () => {
  it("shows FOUNDER during a teacher's 14-day personal trial while FOUNDER is valid", () => {
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    trialState.value = {
      ...trialState.value,
      isInTrial: true,
      isPersonalTrial: true,
      isGlobalTrial: false,
      trialDaysRemaining: 9,
      canGenerateLessons: true,
    };
    withQueryClient(h(TrialStatusBanner));
    expect(screen.getByText(/Free trial: 9 days left\./)).toBeTruthy();
    expect(screen.getByTestId("founder-offer").textContent).toContain("FOUNDER");
  });

  it("hides FOUNDER during a personal trial after 13 December 2026", () => {
    vi.setSystemTime(new Date("2026-12-14T00:00:01Z"));
    trialState.value = {
      ...trialState.value,
      isInTrial: true,
      isPersonalTrial: true,
      isGlobalTrial: false,
      trialDaysRemaining: 7,
      canGenerateLessons: true,
    };
    withQueryClient(h(TrialStatusBanner));
    expect(screen.getByText(/Free trial: 7 days left\./)).toBeTruthy();
    expect(screen.queryByTestId("founder-offer")).toBeNull();
  });
});

describe("BuyCreditsPage audience copy and billing choice", () => {
  it("names Cambly beside Preply and italki", () => {
    vi.setSystemTime(new Date("2026-12-11T12:00:00Z"));
    withQueryClient(h(BuyCreditsPage));
    expect(screen.getByText(/for Cambly, Preply and italki tutors/)).toBeTruthy();
  });

  it("defaults to monthly ($19.99/month) and lets teachers switch to yearly ($199/year, 2 months free)", async () => {
    vi.setSystemTime(new Date("2026-12-11T12:00:00Z"));
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ sessionId: "cs_mock", url: "https://checkout.example/mock" }),
    } as any);
    try {
      withQueryClient(h(BuyCreditsPage));
      const monthlyOption = screen.getByTestId("billing-option-monthly");
      const yearlyOption = screen.getByTestId("billing-option-yearly");
      expect(monthlyOption.getAttribute("aria-checked")).toBe("true");
      expect(yearlyOption.getAttribute("aria-checked")).toBe("false");
      expect(yearlyOption.textContent).toContain("2 months free");
      expect(yearlyOption.textContent).toContain("$199");

      fireEvent.click(yearlyOption);
      expect(yearlyOption.getAttribute("aria-checked")).toBe("true");
      expect(monthlyOption.getAttribute("aria-checked")).toBe("false");

      const submitBtn = screen.getByRole("button", { name: /Subscribe Now — \$199\/year/ });
      fireEvent.click(submitBtn);
      await vi.waitFor(() => {
        const postCall = fetchSpy.mock.calls.find(([url]) => url === "/api/subscriptions/create");
        expect(postCall).toBeTruthy();
        expect(JSON.parse(String((postCall?.[1] as RequestInit)?.body))).toEqual({
          planId: "unlimited_yearly",
          priceId: "price_unlimited_yearly",
        });
      });
    } finally {
      fetchSpy.mockRestore();
    }
  });
});

describe("LessonGeneratorPage when free time has ended", () => {
  it("shows KeepBuildingCard inline and opens the dialog when the form button is clicked", () => {
    vi.setSystemTime(new Date("2026-12-11T12:00:00Z"));
    withQueryClient(h(LessonGeneratorPage));

    const cardsBefore = screen.getAllByTestId("keep-building-card");
    expect(cardsBefore).toHaveLength(1);
    expect(cardsBefore[0].querySelector('a[href="/buy-credits"]')).toBeTruthy();
    expect(cardsBefore[0].querySelector('a[href="/esl-lessons"]')).toBeTruthy();

    const makeButton = screen.getByRole("button", { name: "Make the lesson" }) as HTMLButtonElement;
    expect(makeButton.disabled).toBe(false);
    fireEvent.click(makeButton);

    expect(screen.getAllByTestId("keep-building-card")).toHaveLength(2);
  });
});
