import express, { type Request as ExpressRequest, Response, NextFunction } from "express";
import compression from "compression";
import { registerRoutes } from "./routes";
import { serveStatic, log } from "./vite";
import { getStripeSync } from './stripeClient';
import { WebhookHandlers } from './webhookHandlers';
import { resolveDatabaseConfig } from './database-url';
import { databaseConfig, pool } from './db';
import { verifyManagedDatabaseCutover } from './database-cutover';
import { ensureDatabaseIndexes } from './db-indexes';
import { scheduleSubscriptionSync } from './subscription-sync';
import { scheduleNextClassEmails } from './next-class-email';
import { billingFailureStatus, startBillingHealthChecks } from './billing-health';
import { captureRegistrationBody } from './registration-gateway';
import { notifyDeployedPages } from './indexnow';
import { redirectWwwPages } from './canonical-host';

const app = express();
// Run before sessions, page guards or static files. The middleware leaves all
// API and non-read requests untouched.
app.use(redirectWwwPages);

async function initStripe() {
  const { connectionString: databaseUrl } = resolveDatabaseConfig();

  const replitDomains = process.env.REPLIT_DOMAINS;
  if (!replitDomains) {
    console.warn('REPLIT_DOMAINS not set - Stripe webhook setup will be skipped');
    return;
  }

  try {
    console.log('Initializing Stripe schema...');
    const { runMigrations } = await import('stripe-replit-sync');
    await runMigrations({
      databaseUrl,
      schema: 'stripe'
    } as any);
    console.log('Stripe schema ready');

    const stripeSync = await getStripeSync();

    // Only the published app registers the Stripe webhook. Development uses
    // the same live Stripe account and database, and the sync library keeps
    // a single managed webhook: registering here would delete production's
    // endpoint and point live events at the dev URL, which fails whenever
    // the workspace is asleep.
    if (process.env.NODE_ENV === 'production') {
      console.log('Setting up managed webhook...');
      const webhookBaseUrl = `https://${replitDomains.split(',')[0]}`;
      const webhookUrl = `${webhookBaseUrl}/api/stripe/webhook`;
      try {
        const result = await stripeSync.findOrCreateManagedWebhook(webhookUrl);
        if (result?.webhook?.url) {
          console.log(`Webhook configured: ${result.webhook.url}`);
        } else {
          console.log(`Webhook setup completed for: ${webhookUrl}`);
        }
      } catch (webhookError: any) {
        console.warn(`Webhook setup warning: ${billingFailureStatus(webhookError)}. Webhook may need to be configured manually.`);
      }
    } else {
      console.log('Skipping Stripe webhook setup outside production');
    }

    console.log('Syncing Stripe data...');
    stripeSync.syncBackfill()
      .then(() => {
        console.log('Stripe data synced');
      })
      .catch((err: any) => {
        console.error('Error syncing Stripe data:', billingFailureStatus(err));
      });
  } catch (error) {
    console.error('Failed to initialize Stripe:', billingFailureStatus(error));
  }
}

app.post(
  '/api/stripe/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['stripe-signature'];

    if (!signature) {
      return res.status(400).json({ error: 'Missing stripe-signature' });
    }

    try {
      const sig = Array.isArray(signature) ? signature[0] : signature;

      if (!Buffer.isBuffer(req.body)) {
        console.error('STRIPE WEBHOOK ERROR: req.body is not a Buffer');
        return res.status(500).json({ error: 'Webhook processing error' });
      }

      await WebhookHandlers.processWebhook(req.body as Buffer, sig);

      res.status(200).json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error.message);
      res.status(400).json({ error: 'Webhook processing error' });
    }
  }
);

// Gzip/deflate text responses (JS bundles, CSS, HTML, JSON). Without this the
// main JS bundle ships uncompressed (~780 KB instead of ~230 KB).
app.use(compression());

// Increased limit for base64 images in blog posts
app.use(express.json({ limit: '10mb', verify: captureRegistrationBody }));
app.use(express.urlencoded({ extended: false, limit: '10mb', verify: captureRegistrationBody }));

// Serve static files from the public directory
app.use(express.static('public'));

// Serve uploads from attached_assets/uploads
import path from "path";
app.use('/uploads', express.static(path.join(process.cwd(), "attached_assets", "uploads")));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      // The line is cut to 80 chars below, so skip serializing large response
      // bodies when there is no room left for them.
      if (capturedJsonResponse && logLine.length < 80) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  await verifyManagedDatabaseCutover(pool, databaseConfig);
  // Not awaited: indexes only speed up queries, so don't delay startup for them.
  void ensureDatabaseIndexes(pool);
  const server = await registerRoutes(app);

  app.use((err: any, _req: ExpressRequest, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    // Log instead of re-throwing: the response has already been sent, and
    // re-throwing would trigger "headers already sent" / crash the process.
    console.error('Unhandled error:', err);
    res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes.
  // Dynamic import: production never loads Vite or its plugins.
  if (app.get("env") === "development") {
    const { setupVite } = await import("./vite-dev");
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port: 5000,
    host: "0.0.0.0",
  }, () => {
    log(`serving on port 5000`);

    // Production only: tell IndexNow about information pages changed in the last week.
    try {
      notifyDeployedPages();
    } catch (error) {
      console.warn('[IndexNow] Deploy notification skipped:', error);
    }

    // Stripe set-up (schema migrations, webhook registration, backfill) takes
    // a few seconds of network calls. Run it after the server is answering so
    // a fresh autoscale server isn't kept waiting. initStripe never throws.
    void initStripe();
    // Production only: regularly correct PlanWise subscription tiers from Stripe.
    scheduleSubscriptionSync();
    // Production only, and only once NEXT_CLASS_EMAILS=on after 14 Dec 2026.
    scheduleNextClassEmails();
    if (process.env.NODE_ENV === "production") startBillingHealthChecks();
  });
})();
