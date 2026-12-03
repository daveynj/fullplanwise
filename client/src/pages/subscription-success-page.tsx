import { trackEvent } from "@/lib/analytics";
import { siteFacts } from "@shared/site-facts";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { CheckCircle2, ArrowLeft, Calendar, CreditCard, Sparkles, Loader2, Info, Clock } from "lucide-react";

interface SubscriptionDetails {
  tier: string;
  renewalDate?: string;
}

type SessionStatus = "checking" | "confirmed" | "pending" | "unconfirmed";

const subscriptionTierMap: Record<string, { name: string }> = {
  'unlimited': { name: 'Unlimited Plan' },
};

async function fetchUserHasUnlimited(): Promise<boolean> {
  try {
    const res = await fetch("/api/user", { credentials: "include" });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.subscriptionTier === "unlimited";
  } catch {
    return false;
  }
}

export default function SubscriptionSuccessPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [subscriptionDetails, setSubscriptionDetails] = useState<SubscriptionDetails | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRechecking, setIsRechecking] = useState<boolean>(false);

  // Extract session ID from URL
  const searchParams = new URLSearchParams(window.location.search);
  const sessionId = searchParams.get("session_id");
  const userId = user?.id;
  const [status, setStatus] = useState<SessionStatus>(sessionId ? "checking" : "unconfirmed");

  const markConfirmed = () => {
    setStatus("confirmed");
    queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    // GA4 de-duplicates purchases by transaction_id, so a reload is not counted twice.
    if (sessionId) {
      trackEvent("purchase", {
        transaction_id: sessionId,
        currency: siteFacts.currency,
        value: Number(siteFacts.priceValue),
      });
    }
    toast({
      title: "Subscription Activated",
      description: "Your unlimited subscription has been activated.",
      variant: "default",
    });
  };

  const handleCheckAgain = async () => {
    if (isRechecking) return;
    setIsRechecking(true);
    try {
      const hasUnlimited = await fetchUserHasUnlimited();
      if (hasUnlimited) {
        markConfirmed();
      }
    } finally {
      setIsRechecking(false);
    }
  };

  // Confirm the checkout session with the server before showing success
  useEffect(() => {
    if (!sessionId) {
      setStatus("unconfirmed");
      return;
    }
    if (!userId) {
      return;
    }

    let cancelled = false;
    setStatus("checking");

    (async () => {
      try {
        const res = await fetch("/api/subscriptions/fetch-session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        });

        if (res.ok) {
          await res.json().catch(() => null);
          if (cancelled) return;
          markConfirmed();
          return;
        }

        // Refetch /api/user in case the subscription is already active
        const hasUnlimited = await fetchUserHasUnlimited();
        if (cancelled) return;
        if (hasUnlimited) {
          markConfirmed();
          return;
        }

        if (res.status === 403) {
          setStatus("pending");
          return;
        }

        setStatus("unconfirmed");
      } catch {
        const hasUnlimited = await fetchUserHasUnlimited();
        if (cancelled) return;
        if (hasUnlimited) {
          markConfirmed();
          return;
        }
        setStatus("unconfirmed");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId, userId, toast]);

  // Get subscription details effect
  useEffect(() => {
    if (status === "confirmed" && sessionId && user) {
      setIsLoading(true);

      const nextRenewal = new Date();
      if (user.subscriptionTier === 'annual') {
        nextRenewal.setDate(nextRenewal.getDate() + 365);
      } else {
        nextRenewal.setDate(nextRenewal.getDate() + 30);
      }

      const forcedTier = searchParams.get("plan");
      const tier = forcedTier === "annual_plan" ? "annual" : user?.subscriptionTier;

      const subscriptionInfo = subscriptionTierMap[tier as string] || {
        name: 'Unlimited Plan',
      };

      setSubscriptionDetails({
        tier: subscriptionInfo.name,
        renewalDate: nextRenewal.toLocaleDateString(),
      });

      setIsLoading(false);
    }
  }, [status, sessionId, user]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-light">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-3xl mx-auto pt-8">
            {status === "checking" && (
              <Card className="shadow-lg">
                <CardHeader className="text-center pb-2">
                  <Loader2 className="mx-auto h-12 w-12 text-primary animate-spin mb-2" />
                  <CardTitle className="text-2xl font-nunito">Checking Your Subscription</CardTitle>
                  <CardDescription>
                    Please wait a moment while we confirm your checkout session.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center pt-4">
                  <Button asChild variant="outline" className="min-w-[200px]">
                    <Link href="/">Back to Dashboard</Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {status === "pending" && (
              <Card className="shadow-lg">
                <CardHeader className="text-center pb-2">
                  <Clock className="mx-auto h-12 w-12 text-primary mb-2" />
                  <CardTitle className="text-2xl font-nunito">Payment Received</CardTitle>
                  <CardDescription>
                    Payment received. Your access is being set up and will appear shortly.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center pt-4 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Button
                      className="bg-primary hover:bg-primary/90 min-w-[200px]"
                      onClick={handleCheckAgain}
                      disabled={isRechecking}
                    >
                      {isRechecking ? "Checking..." : "Check again"}
                    </Button>
                    <Button asChild variant="outline" className="min-w-[200px]">
                      <Link href="/">Back to Dashboard</Link>
                    </Button>
                  </div>
                  <div className="text-sm text-gray-500 pt-2">
                    <p>If you have any questions or need assistance, please contact support.</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {status === "unconfirmed" && (
              <Card className="shadow-lg">
                <CardHeader className="text-center pb-2">
                  <Info className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
                  <CardTitle className="text-2xl font-nunito">We Couldn't Confirm This Subscription</CardTitle>
                  <CardDescription>
                    We could not confirm this checkout session for your account. If you have just subscribed, please check your account settings or return to your dashboard.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center pt-4 space-y-4">
                  <div>
                    <Button asChild className="bg-primary hover:bg-primary/90 min-w-[200px]">
                      <Link href="/">Back to Dashboard</Link>
                    </Button>
                  </div>
                  <div className="text-sm text-gray-500 pt-2">
                    <p>If you have any questions or need assistance, please contact support.</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {status === "confirmed" && (
              <Card className="border-green-100 shadow-lg">
                <CardHeader className="text-center pb-2">
                  <CheckCircle2 className="mx-auto h-16 w-16 text-green-500 mb-2" />
                  <CardTitle className="text-2xl font-nunito">Subscription Activated!</CardTitle>
                  <CardDescription>
                    Thank you for subscribing. You now have unlimited access to lesson generation.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-4">
                  {/* Subscription details */}
                  {!isLoading && subscriptionDetails && (
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                      <h3 className="font-semibold text-lg">Subscription Details</h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-start">
                          <CreditCard className="h-5 w-5 text-primary mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium">Plan</p>
                            <p className="text-gray-600">{subscriptionDetails.tier}</p>
                          </div>
                        </div>

                        <div className="flex items-start">
                          <Calendar className="h-5 w-5 text-primary mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium">Next Renewal</p>
                            <p className="text-gray-600">{subscriptionDetails.renewalDate}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Credit balance */}
                  <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">Subscription Status</h3>
                      <p className="text-gray-600">You can now generate as many lessons as you need.</p>
                    </div>
                    <div className="flex items-center space-x-2 bg-green-100 text-green-800 font-semibold px-3 py-2 rounded-full">
                      <Sparkles className="h-5 w-5" />
                      <span>Unlimited Access</span>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="text-center pt-2">
                    <Button
                      className="bg-primary hover:bg-primary/90 min-w-[200px]"
                      onClick={() => setLocation("/")}
                    >
                      Go to Dashboard
                    </Button>

                    <Button
                      variant="outline"
                      className="mt-2 min-w-[200px]"
                      onClick={() => setLocation("/buy-credits")}
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Credits Page
                    </Button>
                  </div>

                  <div className="text-sm text-gray-500 text-center pt-4">
                    <p>You can manage or cancel your subscription anytime from your account settings.</p>
                    <p className="mt-1">If you have any questions or need assistance, please contact support.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}