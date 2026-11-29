/** The reasons a teacher can give when cancelling; the key is what gets stored. */
export const CANCEL_REASONS = [
  { value: "too_expensive", label: "Too expensive" },
  { value: "not_teaching_enough", label: "Not teaching enough right now" },
  { value: "lessons_did_not_fit", label: "Lessons didn't fit my students" },
  { value: "using_something_else", label: "Using something else" },
  { value: "other", label: "Other" },
] as const;

export type CancelReason = (typeof CANCEL_REASONS)[number]["value"];

export const CANCEL_REASON_TEXT_MAX = 1000;

export function isCancelReason(value: unknown): value is CancelReason {
  return typeof value === "string" && CANCEL_REASONS.some((r) => r.value === value);
}
