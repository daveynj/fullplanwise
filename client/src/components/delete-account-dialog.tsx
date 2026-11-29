import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const DELETE_CONFIRM_WORD = "DELETE";

/** The server answers "502: {json}"; show its message, not the raw text. */
export function deleteErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : "";
  const body = raw.replace(/^\d+:\s*/, "");
  try {
    const parsed = JSON.parse(body) as { message?: unknown };
    if (typeof parsed.message === "string" && parsed.message) return parsed.message;
  } catch {
    // Not JSON: fall through.
  }
  return "We couldn't delete your account. Nothing was deleted. Please try again, or email dave@planwiseesl.com.";
}

/**
 * "Delete my account" with a dialog that says what goes and that it can't be
 * undone. The teacher must type DELETE. A subscription is cancelled first by
 * the server; if that fails, nothing is deleted.
 */
export function DeleteAccountButton() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmDelete() {
    setBusy(true);
    setError(null);
    try {
      await apiRequest("POST", "/api/account/delete", { confirm: DELETE_CONFIRM_WORD });
      queryClient.clear();
      window.location.assign("/");
    } catch (e) {
      setError(deleteErrorMessage(e));
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="destructive" onClick={() => { setOpen(true); setTyped(""); setError(null); }}>
        Delete my account
      </Button>
      <Dialog open={open} onOpenChange={(next) => { if (!busy) setOpen(next); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete your account?</DialogTitle>
            <DialogDescription>
              This is permanent and can't be undone. These are deleted straight away:
            </DialogDescription>
          </DialogHeader>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
            <li>your account and sign-in</li>
            <li>your students, their word lists and practice history</li>
            <li>your lessons</li>
            <li>your students' pages (their links stop working)</li>
          </ul>
          <p className="text-sm text-gray-700">
            If you have a subscription, it is cancelled first, so you aren't charged again.
          </p>
          <div className="space-y-2">
            <Label htmlFor="delete-account-confirm">Type {DELETE_CONFIRM_WORD} to confirm</Label>
            <Input
              id="delete-account-confirm"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
            />
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>Keep my account</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={busy || typed !== DELETE_CONFIRM_WORD}>
              {busy ? "Deleting..." : "Delete everything"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
