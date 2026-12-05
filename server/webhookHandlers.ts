import { getStripeSync } from './stripeClient';
import { handleSubscriptionWebhookEvent } from './subscription-sync';

// Invoice events that describe an invoice Stripe has not created yet (for
// example `invoice.upcoming`) carry no invoice id, so the sync library cannot
// store them.
export function isInvoiceEventWithoutId(event: any): boolean {
  if (!event || typeof event.type !== 'string') return false;
  if (event.type === 'invoice.upcoming') return true;
  return event.type.startsWith('invoice.') && !event.data?.object?.id;
}

function isSignatureError(error: unknown): boolean {
  const e = error as any;
  return (
    e?.type === 'StripeSignatureVerificationError' ||
    e?.name === 'StripeSignatureVerificationError' ||
    /signature/i.test(String(e?.message ?? ''))
  );
}

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    let event: any;
    try {
      event = JSON.parse(payload.toString('utf8'));
    } catch {
      event = undefined;
    }

    const sync = await getStripeSync();
    // Verifies the signature (throws if invalid) and mirrors the event into
    // the stripe schema tables.
    try {
      await sync.processWebhook(payload, signature);
    } catch (error) {
      if (!isSignatureError(error) && isInvoiceEventWithoutId(event)) {
        // Nothing to store for these: answer 200 so Stripe does not retry.
        console.warn(
          `Stripe webhook: skipped ${event.type} event ${event.id ?? '(no id)'} with no invoice id`
        );
        return;
      }
      throw error;
    }

    // Signature verified: keep the user's PlanWise subscription tier in step
    // with Stripe. Not awaited so Stripe gets its 200 straight away.
    if (event === undefined) return;
    void handleSubscriptionWebhookEvent(event);
  }
}
