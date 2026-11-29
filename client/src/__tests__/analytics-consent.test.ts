/**
 * Google Analytics consent: everything is denied before GA starts, "Accept"
 * turns analytics on, the choice is remembered, and students never see the bar.
 */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement as h } from "react";
import {
  CONSENT_STORAGE_KEY,
  analyticsCookieNames,
  isStudentFacingPage,
  readConsent,
  saveConsent,
} from "@/lib/analytics-consent";
import { ConsentBar, CookieSettingsLink } from "@/components/consent-bar";

const html = readFileSync("client/index.html", "utf8");

describe("index.html", () => {
  it("denies every consent signal before GA is configured", () => {
    const defaultAt = html.indexOf("gtag('consent', 'default'");
    const configAt = html.indexOf("gtag('config'");
    expect(defaultAt).toBeGreaterThan(-1);
    expect(configAt).toBeGreaterThan(defaultAt);
    const block = html.slice(defaultAt, configAt);
    for (const signal of ["analytics_storage", "ad_storage", "ad_user_data", "ad_personalization"]) {
      expect(block).toMatch(new RegExp(`${signal}:\\s*'denied'`));
    }
  });

  it("only applies a saved Accept off the student pages and the class screen", () => {
    const block = html.slice(html.indexOf("gtag('consent', 'default'"), html.indexOf("gtag('config'"));
    expect(block).toContain("studentFacing");
    expect(block).toContain("!studentFacing");
  });
});

describe("student-facing pages", () => {
  it.each([
    ["/s/abc123", "", true],
    ["/s/abc123/words", "", true],
    ["/lessons/4", "?class=1&stages=1", true],
    ["/", "", false],
    ["/privacy", "", false],
    ["/students", "", false],
  ])("%s%s -> %s", (path, search, expected) => {
    expect(isStudentFacingPage(path, search)).toBe(expected);
  });
});

describe("cookie names", () => {
  it("finds Google's cookies only", () => {
    expect(analyticsCookieNames("connect.sid=1; _ga=GA1.1.2.3; _ga_ZEF2MFWWF6=GS2.1.s1; other=2")).toEqual(["_ga", "_ga_ZEF2MFWWF6"]);
  });
});

describe("the consent bar", () => {
  let gtag: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    localStorage.clear();
    gtag = vi.fn();
    (window as any).gtag = gtag;
    window.history.pushState({}, "", "/");
  });
  afterEach(() => {
    cleanup();
    delete (window as any).gtag;
  });

  it("asks, and Accept grants analytics and remembers it", () => {
    render(h(ConsentBar));
    expect(screen.getByText(/OK to count your visit\?/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe("/privacy");
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(gtag).toHaveBeenCalledWith("consent", "update", { analytics_storage: "granted" });
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe("granted");
    expect(screen.queryByText(/OK to count your visit\?/)).toBeNull();
  });

  it("No thanks keeps analytics denied and remembers it", () => {
    render(h(ConsentBar));
    fireEvent.click(screen.getByRole("button", { name: "No thanks" }));
    expect(gtag).toHaveBeenCalledWith("consent", "update", { analytics_storage: "denied" });
    expect(readConsent()).toBe("denied");
  });

  it("stays away once a choice is saved, and Cookie settings brings it back", () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
    render(h("div", null, h(ConsentBar), h(CookieSettingsLink)));
    expect(screen.queryByText(/OK to count your visit\?/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    expect(screen.getByText(/OK to count your visit\?/)).toBeTruthy();
  });

  it("is not shown on a student's page or the class screen", () => {
    window.history.pushState({}, "", "/s/abc123");
    render(h(ConsentBar));
    expect(screen.queryByText(/OK to count your visit\?/)).toBeNull();
    cleanup();
    window.history.pushState({}, "", "/lessons/4?class=1");
    render(h(ConsentBar));
    expect(screen.queryByText(/OK to count your visit\?/)).toBeNull();
  });

  it("saveConsent works without gtag (blocked by an ad blocker)", () => {
    delete (window as any).gtag;
    expect(() => saveConsent("denied")).not.toThrow();
  });
});
