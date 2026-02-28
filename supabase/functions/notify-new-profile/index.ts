import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function hmacSign(data: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function createToken(designerId: string, action: string, secret: string): Promise<string> {
  const expires = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = `${designerId}:${action}:${expires}`;
  return hmacSign(payload, secret).then(
    (sig) => btoa(JSON.stringify({ designerId, action, expires, sig }))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY")!;
    const adminEmail = Deno.env.get("ADMIN_EMAIL")!;

    // Verify user
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(
      authHeader.replace("Bearer ", "")
    );
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub;

    // Admin client
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Get designer profile
    const { data: dp, error: dpError } = await adminClient
      .from("designer_profiles")
      .select("id, profession, tagline, bio, street, postal_code, city, bundesland, website, user_id, approval_status")
      .eq("user_id", userId)
      .single();

    if (dpError || !dp) {
      return new Response(JSON.stringify({ error: "Designer profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update status to pending
    const { error: updateError } = await adminClient
      .from("designer_profiles")
      .update({ approval_status: "pending", admin_notes: null })
      .eq("id", dp.id);

    if (updateError) throw updateError;

    // Get profile info (name, avatar)
    const { data: profile } = await adminClient
      .from("profiles")
      .select("full_name, avatar_url, email")
      .eq("id", userId)
      .single();

    // Get first 3 portfolio images
    const { data: portfolioImages } = await adminClient
      .from("portfolio_images")
      .select("image_url, title, industry")
      .eq("designer_id", dp.id)
      .order("display_order", { ascending: true });

    // Generate approval tokens
    const approveToken = await createToken(dp.id, "approve", serviceRoleKey);
    const rejectToken = await createToken(dp.id, "reject", serviceRoleKey);

    const approveUrl = `${supabaseUrl}/functions/v1/approve-profile?token=${approveToken}`;
    const rejectUrl = `${supabaseUrl}/functions/v1/approve-profile?token=${rejectToken}`;

    // Build email HTML
    const name = profile?.full_name || "Unbekannt";
    const avatarHtml = profile?.avatar_url
      ? `<img src="${profile.avatar_url}" alt="Profilbild" style="width:80px;height:80px;border-radius:50%;object-fit:cover;" />`
      : "";

    const portfolioHtml = (portfolioImages || [])
      .map(
        (img) =>
          `<div style="display:inline-block;vertical-align:top;margin:0 8px 8px 0;text-align:center;">
            <a href="${img.image_url}" target="_blank"><img src="${img.image_url}" alt="Portfolio" style="width:200px;height:150px;object-fit:cover;border-radius:8px;" /></a>
            <div style="font-size:12px;margin-top:4px;">${img.title || ""}</div>
            <div style="font-size:11px;color:#666;">${img.industry || ""}</div>
          </div>`
      )
      .join("");

    const emailHtml = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <h2>Neues Profil zur Prüfung</h2>
      <div style="margin:16px 0;">${avatarHtml}</div>
      <table style="border-collapse:collapse;width:100%;">
        <tr><td style="padding:4px 8px;font-weight:bold;">Name</td><td style="padding:4px 8px;">${name}</td></tr>
        <tr><td style="padding:4px 8px;font-weight:bold;">E-Mail</td><td style="padding:4px 8px;">${profile?.email || "-"}</td></tr>
        <tr><td style="padding:4px 8px;font-weight:bold;">Profession</td><td style="padding:4px 8px;">${dp.profession || "-"}</td></tr>
        <tr><td style="padding:4px 8px;font-weight:bold;">Tagline</td><td style="padding:4px 8px;">${dp.tagline || "-"}</td></tr>
        <tr><td style="padding:4px 8px;font-weight:bold;">Bio</td><td style="padding:4px 8px;">${dp.bio || "-"}</td></tr>
        <tr><td style="padding:4px 8px;font-weight:bold;">Adresse</td><td style="padding:4px 8px;">${[dp.street, `${dp.postal_code || ""} ${dp.city || ""}`.trim(), dp.bundesland].filter(Boolean).join(", ") || "-"}</td></tr>
        <tr><td style="padding:4px 8px;font-weight:bold;">Website</td><td style="padding:4px 8px;">${dp.website ? `<a href="${dp.website}" target="_blank">${dp.website}</a>` : "-"}</td></tr>
      </table>
      ${portfolioHtml ? `<div style="margin:16px 0;"><strong>Portfolio:</strong><br/><div style="display:flex;gap:8px;margin-top:8px;">${portfolioHtml}</div></div>` : ""}
      <div style="margin:24px 0;">
        <a href="${approveUrl}" style="display:inline-block;padding:12px 24px;background:#22c55e;color:white;text-decoration:none;border-radius:6px;font-weight:bold;margin-right:12px;">✅ Freigeben</a>
        <a href="${rejectUrl}" style="display:inline-block;padding:12px 24px;background:#ef4444;color:white;text-decoration:none;border-radius:6px;font-weight:bold;">❌ Ablehnen</a>
      </div>
    </div>`;

    // Send email via Resend
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Designer Finder <noreply@designer-finder.com>",
        to: [adminEmail],
        subject: `Neues Profil: ${name} (${dp.profession || "?"})`,
        html: emailHtml,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      console.error("Resend error:", errText);
      // Still return success since status was updated
    } else {
      await resendRes.text();
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
