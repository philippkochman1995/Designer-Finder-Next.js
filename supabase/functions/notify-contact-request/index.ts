import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { contactRequestId } = await req.json();

    if (!contactRequestId) {
      throw new Error("Missing contactRequestId");
    }

    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Load contact request
    const { data: contactRequest, error: crError } = await supabase
      .from("contact_requests")
      .select("id, sender_name, sender_email, message, designer_id")
      .eq("id", contactRequestId)
      .maybeSingle();

    if (crError || !contactRequest) {
      throw new Error(`Contact request not found: ${crError?.message || "no data"}`);
    }

    // Load designer profile → user_id
    const { data: designerProfile, error: dpError } = await supabase
      .from("designer_profiles")
      .select("user_id")
      .eq("id", contactRequest.designer_id)
      .maybeSingle();

    if (dpError || !designerProfile) {
      throw new Error(`Designer profile not found: ${dpError?.message || "no data"}`);
    }

    // Load designer email from profiles
    const { data: profile, error: pError } = await supabase
      .from("profiles")
      .select("email, full_name")
      .eq("id", designerProfile.user_id)
      .maybeSingle();

    if (pError || !profile || !profile.email) {
      throw new Error(`Designer email not found: ${pError?.message || "no data"}`);
    }

    const designerFirstName = profile.full_name?.split(" ")[0] || "Designer";
    const dashboardUrl = "https://designerfinder.at/dashboard/kontaktanfragen";

    const emailHtml = `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Neue Kontaktanfrage</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f4f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 500px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <tr>
            <td style="padding: 40px 40px 30px; text-align: center; border-bottom: 1px solid #e4e4e7;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #18181b;">Designer Finder</h1>
            </td>
          </tr>
          <tr>
            <td style="padding: 40px;">
              <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 600; color: #18181b;">
                Neue Kontaktanfrage
              </h2>
              <p style="margin: 0 0 24px; font-size: 16px; line-height: 1.6; color: #52525b;">
                Hallo ${designerFirstName}, du hast eine neue Projektanfrage erhalten!
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px; background-color: #fafafa; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 8px; font-size: 14px; color: #71717a;">Name</p>
                    <p style="margin: 0 0 16px; font-size: 16px; font-weight: 500; color: #18181b;">${escapeHtml(contactRequest.sender_name)}</p>
                    <p style="margin: 0 0 8px; font-size: 14px; color: #71717a;">E-Mail</p>
                    <p style="margin: 0 0 16px; font-size: 16px; font-weight: 500; color: #18181b;">
                      <a href="mailto:${escapeHtml(contactRequest.sender_email)}" style="color: #3b82f6; text-decoration: none;">${escapeHtml(contactRequest.sender_email)}</a>
                    </p>
                    <p style="margin: 0 0 8px; font-size: 14px; color: #71717a;">Nachricht</p>
                    <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #18181b; white-space: pre-wrap;">${escapeHtml(contactRequest.message)}</p>
                  </td>
                </tr>
              </table>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="padding: 8px 0 16px;">
                    <a href="${dashboardUrl}" 
                       style="display: inline-block; padding: 14px 32px; background-color: #18181b; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 8px;">
                      Im Dashboard ansehen
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #71717a;">
                Du kannst direkt auf die E-Mail des Absenders antworten oder die Anfrage in deinem Dashboard verwalten.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 24px 40px; background-color: #fafafa; border-top: 1px solid #e4e4e7; border-radius: 0 0 12px 12px;">
              <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #a1a1aa; text-align: center;">
                Du erhältst diese E-Mail, weil jemand dich über Designer Finder kontaktiert hat.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Designer Finder <noreply@designer-finder.com>",
        to: [profile.email],
        subject: `Neue Kontaktanfrage von ${contactRequest.sender_name}`,
        html: emailHtml,
        reply_to: contactRequest.sender_email,
      }),
    });

    const responseData = await emailResponse.json();

    if (!emailResponse.ok) {
      throw new Error(`Resend API error: ${JSON.stringify(responseData)}`);
    }

    console.log("Contact notification email sent successfully:", responseData);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    console.error("Error in notify-contact-request:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

serve(handler);
