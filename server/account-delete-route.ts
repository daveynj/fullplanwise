import type { Request, Response } from "express";
import type Stripe from "stripe";
import { storage } from "./storage";
import { getBillingHealthAccounts } from "./stripeClient";
import { deleteAccountData } from "./account-deletion";
import { mailchimpService } from "./services/mailchimp.service";
import { RecentLimit } from "./password-reset-email";

export const ACCOUNT_DELETE_CONFIRM_WORD = "DELETE";

const BILLING_REFUSAL =
  "We couldn't cancel your subscription, so your account has not been deleted. Please try again, or email dave@planwiseesl.com.";

type AccountUser = { id: number; email: string | null; isAdmin: boolean; stripeSubscriptionId: string | null; stripeCustomerId: string | null };

/**
 * Cancels the teacher's Stripe subscription straight away (no more charges).
 * Resolves true when nothing is left to bill, false when it could not be
 * confirmed. Same safety checks as the normal cancel route: the subscription
 * must be found in exactly one Stripe account and belong to this teacher.
 */
export async function cancelSubscriptionNow(user: AccountUser): Promise<boolean> {
  if (!user.stripeSubscriptionId) return true;
  try {
    const accounts = getBillingHealthAccounts();
    if (accounts.some(({ client }) => !client)) return false;
    const matches: Array<{ stripe: Stripe; subscription: Stripe.Subscription }> = [];
    for (const { client } of accounts) {
      try {
        matches.push({ stripe: client!, subscription: await client!.subscriptions.retrieve(user.stripeSubscriptionId) });
      } catch (error: unknown) {
        const e = error as { code?: string; statusCode?: number };
        if (e?.code !== "resource_missing" || e?.statusCode !== 404) throw error;
      }
    }
    if (matches.length === 0) return true; // Stripe has no such subscription: nothing to cancel.
    if (matches.length > 1) return false;
    const { stripe, subscription } = matches[0];
    const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id;
    if (subscription.id !== user.stripeSubscriptionId
      || (user.stripeCustomerId && customerId !== user.stripeCustomerId)
      || (subscription.metadata?.userId && subscription.metadata.userId !== String(user.id))) {
      return false;
    }
    if (subscription.status === "canceled" || subscription.status === "incomplete_expired") return true;
    await stripe.subscriptions.cancel(subscription.id);
    return true;
  } catch {
    // Provider errors can contain credential fragments. Never log them.
    console.error("Account deletion: subscription could not be cancelled");
    return false;
  }
}

export interface AccountDeleteDeps {
  getUser: (id: number) => Promise<AccountUser | undefined>;
  cancelSubscription: (user: AccountUser) => Promise<boolean>;
  deleteData: typeof deleteAccountData;
  removeFromMailingList: (email: string) => Promise<void>;
  limiter: RecentLimit;
}

async function archiveMailchimpMember(email: string): Promise<void> {
  try {
    const result = await mailchimpService.archiveMember(email);
    if (!result.success && !result.notOnList) console.warn("Account deletion: could not remove the member from the email list");
  } catch {
    console.warn("Account deletion: could not remove the member from the email list");
  }
}

const defaultDeps: AccountDeleteDeps = {
  getUser: async (id) => (await storage.getUser(id)) as AccountUser | undefined,
  cancelSubscription: cancelSubscriptionNow,
  deleteData: deleteAccountData,
  removeFromMailingList: archiveMailchimpMember,
  limiter: new RecentLimit(5, 60 * 60 * 1000),
};

/**
 * POST /api/account/delete, body { confirm: "DELETE" }. Signed-in teachers only.
 * It needs a JSON body, which a form on another site cannot send, and the
 * confirmation word, so it can't be triggered by a stray request.
 */
export function createAccountDeleteRoute(overrides: Partial<AccountDeleteDeps> = {}) {
  const deps = { ...defaultDeps, ...overrides };
  return async function accountDeleteRoute(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId || req.isAuthenticated?.() === false) return res.status(401).json({ message: "Please sign in." });
    if (!req.is("application/json") || req.body?.confirm !== ACCOUNT_DELETE_CONFIRM_WORD) {
      return res.status(400).json({ message: `Type ${ACCOUNT_DELETE_CONFIRM_WORD} to confirm.` });
    }
    if (!deps.limiter.allow(String(userId))) {
      return res.status(429).json({ message: "Too many attempts. Please try again later." });
    }
    try {
      const user = await deps.getUser(userId);
      if (!user) return res.status(404).json({ message: "Account not found." });
      if (user.isAdmin) {
        return res.status(403).json({ message: "Admin accounts can't be deleted here." });
      }
      if (!(await deps.cancelSubscription(user))) {
        return res.status(502).json({ message: BILLING_REFUSAL });
      }
      const outcome = await deps.deleteData(userId);
      if (outcome === "admin") return res.status(403).json({ message: "Admin accounts can't be deleted here." });
      if (outcome === "not_found") return res.status(404).json({ message: "Account not found." });
      console.log(`Account deleted: user ${userId}`);
      if (user.email) await deps.removeFromMailingList(user.email);
      // The session rows are gone; end this request's session too.
      req.logout(() => {
        req.session?.destroy(() => res.json({ deleted: true }));
      });
    } catch {
      console.error(`Account deletion failed for user ${userId}`);
      res.status(500).json({ message: "We couldn't delete your account. Nothing was deleted. Please try again, or email dave@planwiseesl.com." });
    }
  };
}

export const accountDeleteRoute = createAccountDeleteRoute();
