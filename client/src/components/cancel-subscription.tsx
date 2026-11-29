import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CANCEL_REASONS, CANCEL_REASON_TEXT_MAX } from "@shared/cancel-reasons";

/**
 * "Cancel Subscription" button with a short dialog asking for the main reason,
 * then confirming. Works the same during the free period: the subscription
 * stops at the end of the current period (see server/subscription-cancel-route.ts).
 */
export function CancelSubscriptionButton() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [text, setText] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  async function confirmCancel() {
    setIsCancelling(true);
    try {
      const response = await apiRequest("POST", "/api/subscriptions/cancel", {
        reason: reason || undefined,
        text: text.trim() || undefined,
      });
      const result = await response.json();
      toast({
        title: "Cancellation scheduled",
        description: `Your subscription will end on ${result.endDate}. You keep your current access until then.`,
      });
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    } catch {
      toast({
        title: "Cancellation not confirmed",
        description: "We couldn't confirm your cancellation. Your access has not changed, but your subscription may still renew. Please refresh your account or contact support to confirm.",
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        className="text-red-600 border-red-200 hover:bg-red-50"
        disabled={isCancelling}
        onClick={() => setOpen(true)}
        data-testid="cancel-subscription-button"
      >
        {isCancelling ? "Cancelling…" : "Cancel Subscription"}
      </Button>
      <Dialog open={open} onOpenChange={(next) => { if (!isCancelling) setOpen(next); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>What's the main reason?</DialogTitle>
            <DialogDescription>
              Your subscription stays active until the end of the current billing period. Your answer helps us improve.
            </DialogDescription>
          </DialogHeader>
          <RadioGroup value={reason} onValueChange={setReason} className="gap-2">
            {CANCEL_REASONS.map((r) => (
              <div key={r.value} className="flex items-center gap-2">
                <RadioGroupItem value={r.value} id={`cancel-reason-${r.value}`} />
                <Label htmlFor={`cancel-reason-${r.value}`} className="font-normal">{r.label}</Label>
              </div>
            ))}
          </RadioGroup>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={CANCEL_REASON_TEXT_MAX}
            placeholder="Anything else you'd like to tell us? (optional)"
            aria-label="Anything else (optional)"
          />
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={isCancelling}>Keep my subscription</Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={confirmCancel}
              disabled={isCancelling}
              data-testid="confirm-cancel-subscription"
            >
              {isCancelling ? "Cancelling…" : "Confirm cancellation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
