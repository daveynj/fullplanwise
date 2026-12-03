/**
 * Captures the server-prerendered library hub intro from #lesson-prerender
 * before React's createRoot() replaces #root, so a hub page renders the same
 * intro on first paint while /api/public-lesson-index loads.
 */
let captured: { path: string; intro: string } | null = null;

const normalisePath = (path: string): string => path.replace(/\/+$/, "") || "/";

export function capturePrerenderHubIntro(): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const intro = document
    .querySelector("#lesson-prerender [data-hub-intro]")
    ?.getAttribute("data-hub-intro");
  if (intro) {
    captured = { path: normalisePath(window.location.pathname), intro };
  }
}

export function getPrerenderHubIntro(pathname: string): string | null {
  if (!captured) return null;
  return captured.path === normalisePath(pathname) ? captured.intro : null;
}

export function resetPrerenderHubIntro(): void {
  captured = null;
}
