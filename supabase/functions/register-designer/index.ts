import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM_EMAIL = "Designer Finder <noreply@designer-finder.com>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function buildEmailHtml(safeName: string, confirmationUrl: string): string {
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>E-Mail bestätigen</title>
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
              <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 600; color: #18181b;">Hallo ${safeName}!</h2>
              <p style="margin: 0 0 24px; font-size: 16px; line-height: 1.6; color: #52525b;">
                Vielen Dank für deine Registrierung bei Designer Finder. Bitte bestätige deine E-Mail-Adresse, um dein Konto zu aktivieren.
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="padding: 8px 0 32px;">
                    <a href="${confirmationUrl}" style="display: inline-block; padding: 14px 32px; background-color: #18181b; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 8px;">
                      E-Mail bestätigen
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #71717a;">
                Falls der Button nicht funktioniert, kopiere diesen Link in deinen Browser:
              </p>
              <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #3b82f6; word-break: break-all;">
                <a href="${confirmationUrl}" style="color: #3b82f6; text-decoration: underline;">${confirmationUrl}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 24px 40px; background-color: #fafafa; border-top: 1px solid #e4e4e7; border-radius: 0 0 12px 12px;">
              <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #a1a1aa; text-align: center;">
                Du erhältst diese E-Mail, weil du dich bei Designer Finder registriert hast. 
                Falls du dich nicht registriert hast, kannst du diese E-Mail ignorieren.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendConfirmationEmail(email: string, confirmationUrl: string): Promise<{ sent: boolean; resendId?: string; error?: string }> {
  if (!RESEND_API_KEY) {
    console.error("[resend-send] RESEND_API_KEY is not configured");
    return { sent: false, error: "RESEND_API_KEY not configured" };
  }

  const safeName = email.split("@")[0].replace(/[<>"'&]/g, (c: string) => {
    const map: Record<string, string> = { "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "&": "&amp;" };
    return map[c] || c;
  });

  const emailHtml = buildEmailHtml(safeName, confirmationUrl);

  const emailResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: [email],
      subject: "Bestätige deine E-Mail-Adresse",
      html: emailHtml,
    }),
  });

  const resendData = await emailResponse.json();

  if (!emailResponse.ok) {
    console.error("[resend-send] Resend error:", resendData);
    return { sent: false, error: JSON.stringify(resendData) };
  }

  console.log("[resend-send] Email sent, resend_id:", resendData.id);
  return { sent: true, resendId: resendData.id };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password } = await req.json();

    // --- Server-side validation ---
    if (!email || typeof email !== "string") {
      return jsonResponse({ success: false, code: "INVALID_EMAIL", message: "E-Mail ist erforderlich." }, 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedEmail = email.trim().toLowerCase();
    if (!emailRegex.test(trimmedEmail) || trimmedEmail.length > 255) {
      return jsonResponse({ success: false, code: "INVALID_EMAIL", message: "Bitte gib eine gültige E-Mail-Adresse ein." }, 400);
    }

    if (!password || typeof password !== "string" || password.length < 8) {
      return jsonResponse({ success: false, code: "WEAK_PASSWORD", message: "Passwort: min. 8 Zeichen, 1 Groß-/Kleinbuchstabe, 1 Zahl, 1 Sonderzeichen" }, 400);
    }

    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^a-zA-Z0-9]/.test(password)) {
      return jsonResponse({ success: false, code: "WEAK_PASSWORD", message: "Passwort: min. 8 Zeichen, 1 Groß-/Kleinbuchstabe, 1 Zahl, 1 Sonderzeichen" }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    const redirectTo = `${req.headers.get("origin") || "https://designer-finder.lovable.app"}/confirm-email`;

    // 1. Try to create user
    console.log("[createUser] Attempting for:", trimmedEmail);
    const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: trimmedEmail,
      password,
      email_confirm: false,
    });

    if (createError) {
      console.log("[createUser] Error:", createError.message);

      // Handle "already registered" — check if confirmed or not
      if (createError.message?.includes("already been registered") || createError.message?.includes("already exists")) {
        // Look up user to check confirmation status
        const { data: listData } = await supabaseAdmin.auth.admin.listUsers({ filter: trimmedEmail, page: 1, perPage: 1 });
        const existingUser = listData?.users?.find(u => u.email === trimmedEmail);

        if (existingUser?.email_confirmed_at) {
          // Already confirmed — real duplicate
          return jsonResponse({ success: false, code: "ALREADY_REGISTERED", message: "Diese E-Mail-Adresse ist bereits vergeben." }, 409);
        }

        // Not confirmed — resend confirmation
        console.log("[resend-flow] User exists but unconfirmed, generating new link");
        const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
          type: "signup",
          email: trimmedEmail,
          options: { redirectTo },
        });

        if (linkError || !linkData?.properties?.action_link) {
          console.error("[generateLink] Error on resend:", linkError);
          return jsonResponse({ success: true, emailSent: false, code: "LINK_FAILED", message: "Konto existiert, aber Bestätigungsmail konnte nicht gesendet werden." });
        }

        const result = await sendConfirmationEmail(trimmedEmail, linkData.properties.action_link);
        return jsonResponse({ success: true, emailSent: result.sent, resendId: result.resendId, code: "RESENT", message: "Bestätigungsmail wurde erneut gesendet." });
      }

      return jsonResponse({ success: false, code: "CREATE_FAILED", message: createError.message }, 400);
    }

    const userId = userData.user.id;
    console.log("[createUser] Success, userId:", userId);

    // 2. Add designer role
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: userId, role: "designer" })
      .select()
      .single();

    if (roleError && !roleError.message?.includes("duplicate")) {
      console.error("[role-insert] Error:", roleError);
    }

    // 3. Create designer profile
    const { error: profileError } = await supabaseAdmin
      .from("designer_profiles")
      .insert({ user_id: userId, is_visible: false })
      .select()
      .single();

    if (profileError && !profileError.message?.includes("duplicate")) {
      console.error("[profile-insert] Error:", profileError);
    }

    // 4. Generate confirmation link
    console.log("[generateLink] Generating for:", trimmedEmail);
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: "signup",
      email: trimmedEmail,
      options: { redirectTo },
    });

    if (linkError || !linkData?.properties?.action_link) {
      console.error("[generateLink] Error:", linkError);
      return jsonResponse({ success: true, emailSent: false, code: "LINK_FAILED", message: "Konto erstellt, aber Bestätigungsmail konnte nicht gesendet werden." });
    }

    // 5. Send email via Resend
    const emailResult = await sendConfirmationEmail(trimmedEmail, linkData.properties.action_link);

    console.log("[complete] Registration done, emailSent:", emailResult.sent, "resendId:", emailResult.resendId);

    return jsonResponse({
      success: true,
      emailSent: emailResult.sent,
      resendId: emailResult.resendId,
      code: "CREATED",
      message: emailResult.sent ? "Registrierung erfolgreich." : "Konto erstellt, aber E-Mail konnte nicht gesendet werden.",
    });
  } catch (error: unknown) {
    console.error("[register-designer] Unhandled error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return jsonResponse({ success: false, code: "SERVER_ERROR", message: msg }, 500);
  }
};

serve(handler);
