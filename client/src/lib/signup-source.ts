const STORAGE_KEY = "pw_first_touch";

interface FirstTouch {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  referrer: string;
  landing: string;
}

/** Saves where the first visit came from. First touch wins: never overwritten. */
export function captureFirstTouch(): void {
  try {
    if (localStorage.getItem(STORAGE_KEY)) return;
    const params = new URLSearchParams(window.location.search);
    const touch: FirstTouch = {
      referrer: document.referrer || "",
      landing: window.location.pathname,
    };
    for (const key of ["utm_source", "utm_medium", "utm_campaign"] as const) {
      const value = params.get(key);
      if (value) touch[key] = value.slice(0, 200);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(touch));
  } catch {
    // Private mode or blocked storage: the sign-up simply has no source.
  }
}

/** The saved first touch, or undefined when there is none. */
export function getFirstTouch(): FirstTouch | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FirstTouch) : undefined;
  } catch {
    return undefined;
  }
}
