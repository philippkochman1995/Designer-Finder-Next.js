import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface NotificationRequest {
  designerId: string;
  type: "experience" | "student" | "award_winner";
  documentPath: string;
}

const typeLabels: Record<string, string> = {
  experience: "Berufserfahrung",
  student: "Student:in",
  award_winner: "Preisträger:in",
};

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!ADMIN_EMAIL) {
      throw new Error("ADMIN_EMAIL not configured");
    }

    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY not configured");
    }

    // --- Authentication: verify JWT ---
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claims, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claims?.claims?.sub) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const userId = claims.claims.sub as string;

    const { designerId, type, documentPath }: NotificationRequest = await req.json();

    // Create Supabase client with service role to access private data
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // --- Ownership check: caller must own this designer profile ---
    const { data: ownerCheck } = await supabase
      .from("designer_profiles")
      .select("user_id")
      .eq("id", designerId)
      .single();

    if (!ownerCheck || ownerCheck.user_id !== userId) {
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get designer info
    const { data: designer, error: designerError } = await supabase
      .from("designer_profiles")
      .select(`
        id,
        user_id,
        profiles!inner(full_name, email)
      `)
      .eq("id", designerId)
      .single();

    if (designerError || !designer) {
      throw new Error("Designer not found");
    }

    // Handle the profiles relation (it's an object because of !inner join)
    const profileData = designer.profiles as unknown as { full_name: string | null; email: string };
    const designerName = profileData?.full_name || "Unbekannt";
    const designerEmail = profileData?.email || "Keine E-Mail";

    // Create signed URL for the document (valid for 7 days)
    const { data: signedUrlData, error: signedUrlError } = await supabase.storage
      .from("verification-documents")
      .createSignedUrl(documentPath, 60 * 60 * 24 * 7); // 7 days

    if (signedUrlError) {
      console.error("Error creating signed URL:", signedUrlError);
    }

    const documentUrl = signedUrlData?.signedUrl || "URL konnte nicht generiert werden";
    const typeLabel = typeLabels[type] || type;
    const submittedAt = new Date().toLocaleString("de-AT", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    // Send email to admin using Resend API directly
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Designer Finder <noreply@designer-finder.com>",
        to: [ADMIN_EMAIL],
        subject: `Neue Verifizierungsanfrage: ${typeLabel} von ${designerName}`,
        html: `
          <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #1a1a1a; font-size: 24px; margin-bottom: 24px;">
              Neue Verifizierungsanfrage
            </h1>
            
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
              <p style="margin: 0 0 8px 0;"><strong>Typ:</strong> ${typeLabel}</p>
              <p style="margin: 0 0 8px 0;"><strong>Designer:</strong> ${designerName}</p>
              <p style="margin: 0 0 8px 0;"><strong>E-Mail:</strong> ${designerEmail}</p>
              <p style="margin: 0;"><strong>Eingereicht am:</strong> ${submittedAt}</p>
            </div>
            
            <p style="margin-bottom: 24px;">
              <a href="${documentUrl}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 500;">
                📄 Dokument ansehen
              </a>
            </p>
            
            <p style="color: #666; font-size: 14px;">
              Dieser Link ist 7 Tage gültig. Um die Anfrage zu bearbeiten, gehe ins Backend-Dashboard und aktualisiere den Status in der Tabelle <code>verification_requests</code>.
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;" />
            
            <p style="color: #999; font-size: 12px;">
              Diese E-Mail wurde automatisch von Designer Finder gesendet.
            </p>
          </div>
        `,
      }),
    });

    const responseData = await emailResponse.json();

    if (!emailResponse.ok) {
      throw new Error(`Resend API error: ${JSON.stringify(responseData)}`);
    }

    console.log("Admin notification sent:", responseData);

    return new Response(
      JSON.stringify({ success: true, data: responseData }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: unknown) {
    console.error("Error in notify-verification-request:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
