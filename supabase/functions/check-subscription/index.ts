import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

// Map product IDs to membership tiers
const PRODUCT_TIER_MAP: Record<string, string> = {
  'prod_TuxeYTLUMaUh67': 'plus',
  'prod_TuxeSndH5K7IwH': 'studio',
  'prod_TuxfcqG2JzEJr4': 'agency',
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");

    // Auth client with anon key for token validation (supports ES256 signing keys)
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    // Service role client for privileged DB operations
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) throw new Error(`Authentication error: ${claimsError?.message || 'No claims'}`);
    
    const userId = claimsData.claims.sub as string;
    const userEmail = claimsData.claims.email as string;
    if (!userEmail) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId, email: userEmail });

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const customers = await stripe.customers.list({ email: userEmail, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No customer found");
      
      await supabaseAdmin
        .from('designer_profiles')
        .update({ membership_tier: 'free' })
        .eq('user_id', userId);

      return new Response(JSON.stringify({ 
        subscribed: false,
        tier: 'free',
        subscription_end: null,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });

    const hasActiveSub = subscriptions.data.length > 0;
    let tier = 'free';
    let subscriptionEnd: string | null = null;
    let priceId: string | null = null;
    let cancelAtPeriodEnd = false;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
      priceId = subscription.items.data[0].price.id;
      const productId = subscription.items.data[0].price.product as string;
      tier = PRODUCT_TIER_MAP[productId] || 'free';
      cancelAtPeriodEnd = subscription.cancel_at_period_end === true;
      logStep("Active subscription found", { 
        subscriptionId: subscription.id, 
        tier,
        productId,
        endDate: subscriptionEnd,
        cancelAtPeriodEnd,
      });

      await supabaseAdmin
        .from('designer_profiles')
        .update({ membership_tier: tier })
        .eq('user_id', userId);

      await supabaseAdmin
        .from('subscriptions')
        .upsert({
          designer_id: (await supabaseAdmin
            .from('designer_profiles')
            .select('id')
            .eq('user_id', userId)
            .single()).data?.id,
          stripe_customer_id: customerId,
          stripe_subscription_id: subscription.id,
          status: 'active',
          current_period_end: subscriptionEnd,
          price_id: priceId,
        }, { onConflict: 'designer_id' });

    } else {
      logStep("No active subscription found");
      
      await supabaseAdmin
        .from('designer_profiles')
        .update({ membership_tier: 'free' })
        .eq('user_id', userId);
    }

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      tier,
      subscription_end: subscriptionEnd,
      price_id: priceId,
      cancel_at_period_end: cancelAtPeriodEnd,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
