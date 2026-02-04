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

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No customer found");
      
      // Also update the database to ensure consistency
      await supabaseClient
        .from('designer_profiles')
        .update({ membership_tier: 'free' })
        .eq('user_id', user.id);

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

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
      priceId = subscription.items.data[0].price.id;
      const productId = subscription.items.data[0].price.product as string;
      tier = PRODUCT_TIER_MAP[productId] || 'free';
      logStep("Active subscription found", { 
        subscriptionId: subscription.id, 
        tier,
        productId,
        endDate: subscriptionEnd 
      });

      // Update designer_profiles with the correct tier
      await supabaseClient
        .from('designer_profiles')
        .update({ membership_tier: tier })
        .eq('user_id', user.id);

      // Update or insert subscription record
      await supabaseClient
        .from('subscriptions')
        .upsert({
          designer_id: (await supabaseClient
            .from('designer_profiles')
            .select('id')
            .eq('user_id', user.id)
            .single()).data?.id,
          stripe_customer_id: customerId,
          stripe_subscription_id: subscription.id,
          status: 'active',
          current_period_end: subscriptionEnd,
          price_id: priceId,
        }, { onConflict: 'designer_id' });

    } else {
      logStep("No active subscription found");
      
      // Reset to free tier
      await supabaseClient
        .from('designer_profiles')
        .update({ membership_tier: 'free' })
        .eq('user_id', user.id);
    }

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      tier,
      subscription_end: subscriptionEnd,
      price_id: priceId,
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
