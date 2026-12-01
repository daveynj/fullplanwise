/**
 * /student-experience shows a picture of a real student page: the page's own
 * view with clearly made-up data. It loads nothing from the server, can't be
 * clicked into, and says it is sample data.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";
import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { SampleStudentPage, SAMPLE_STUDENT_PAGE } from "@/components/student-page/sample-student-page";

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchMock = vi.fn(async () => {
    throw new Error("The sample student page must not fetch anything");
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("sample student page", () => {
  it("renders the student page's own view from sample data, with no network calls", async () => {
    const client = new QueryClient();
    render(h(QueryClientProvider, { client }, h(SampleStudentPage)));
    const figure = screen.getByTestId("sample-student-page");
    expect(figure.textContent).toContain("Hi Sample student");
    expect(figure.textContent).toContain("Practise your words");
    expect(figure.textContent).toContain("Growing Plants at Home");
    expect(figure.textContent).toContain("Word sheet (PDF)");
    expect(figure.textContent).toContain("sample data (not a real student)");
    expect(figure.textContent).toContain("Your teacher can see your idea next time they open PlanWise.");
    expect(figure.textContent).not.toMatch(/Your name|straight away/);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(client.getQueryCache().getAll()).toHaveLength(0);
  });

  it("is a picture: inert and hidden from screen readers, with the caption read instead", () => {
    render(h(QueryClientProvider, { client: new QueryClient() }, h(SampleStudentPage)));
    const picture = screen.getByTestId("sample-student-page").querySelector("[inert]");
    expect(picture).not.toBeNull();
    expect(picture!.getAttribute("aria-hidden")).toBe("true");
    const links = [...picture!.querySelectorAll("a")];
    expect(links.some((a) => a.getAttribute("href")?.startsWith("/s/sample/"))).toBe(true);
    for (const a of links) expect(a.getAttribute("rel"), a.getAttribute("href") ?? "").toContain("nofollow");
  });

  it("uses a made-up student, not a real one", () => {
    expect(SAMPLE_STUDENT_PAGE.student.name).toBe("Sample student");
    expect(SAMPLE_STUDENT_PAGE.teacherName).toBeNull();
  });
});
