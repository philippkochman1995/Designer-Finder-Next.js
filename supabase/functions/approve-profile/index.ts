import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

async function hmacVerify(data: string, signature: string, secret: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const expected = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  const expectedB64 = btoa(String.fromCharCode(...new Uint8Array(expected)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return expectedB64 === signature;
}

function htmlResponse(title: string, message: string, success: boolean): Response {
  const color = success ? "#22c55e" : "#ef4444";
  const icon = success ? "&#10004;" : "&#10008;";
  const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f9fafb;">
  <div style="text-align:center;padding:40px;background:white;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.1);max-width:400px;">
    <div style="font-size:48px;margin-bottom:16px;">${icon}</div>
    <h1 style="color:${color};margin:0 0 8px;">${title}</h1>
    <p style="color:#6b7280;margin:0;">${message}</p>
  </div>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: new Headers({
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    }),
  });
}

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const tokenParam = url.searchParams.get("token");

    if (!tokenParam) {
      return htmlResponse("Fehler", "Kein Token angegeben.", false);
    }

    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;

    // Decode token
    let payload: { designerId: string; action: string; expires: number; sig: string };
    try {
      const padded = tokenParam.replace(/-/g, "+").replace(/_/g, "/");
      payload = JSON.parse(atob(padded));
    } catch {
      return htmlResponse("Fehler", "Ungültiges Token.", false);
    }

    // Verify expiry
    if (Date.now() > payload.expires) {
      return htmlResponse("Abgelaufen", "Dieser Link ist abgelaufen.", false);
    }

    // Verify HMAC
    const data = `${payload.designerId}:${payload.action}:${payload.expires}`;
    const valid = await hmacVerify(data, payload.sig, serviceRoleKey);
    if (!valid) {
      return htmlResponse("Fehler", "Ungültige Signatur.", false);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    if (payload.action === "approve") {
      const { error } = await adminClient
        .from("designer_profiles")
        .update({ approval_status: "approved" })
        .eq("id", payload.designerId);

      if (error) throw error;
      return htmlResponse("Profil freigegeben", "Das Designer-Profil ist jetzt sichtbar.", true);
    } else if (payload.action === "reject") {
      const { error } = await adminClient
        .from("designer_profiles")
        .update({ approval_status: "rejected" })
        .eq("id", payload.designerId);

      if (error) throw error;
      return htmlResponse("Profil abgelehnt", "Das Designer-Profil wurde abgelehnt.", false);
    } else {
      return htmlResponse("Fehler", "Unbekannte Aktion.", false);
    }
  } catch (error) {
    console.error("Error:", error);
    return htmlResponse("Fehler", "Ein interner Fehler ist aufgetreten.", false);
  }
});
