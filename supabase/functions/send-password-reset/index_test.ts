import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { assertEquals } from "https://deno.land/std@0.224.0/assert/assert_equals.ts";
import { assertExists } from "https://deno.land/std@0.224.0/assert/assert_exists.ts";

const SUPABASE_URL = Deno.env.get("VITE_SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("VITE_SUPABASE_PUBLISHABLE_KEY")!;
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/send-password-reset`;

Deno.test("send-password-reset: OPTIONS returns 200 (CORS)", async () => {
  const res = await fetch(FUNCTION_URL, { method: "OPTIONS" });
  assertEquals(res.status, 200);
  await res.text();
});

Deno.test("send-password-reset: missing fields returns 500", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({}),
  });
  assertEquals(res.status, 500);
  const data = await res.json();
  assertEquals(data.success, false);
});

Deno.test("send-password-reset: disallowed URL returns 500", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({ email: "test@example.com", resetUrl: "https://evil-site.com/reset" }),
  });
  assertEquals(res.status, 500);
  const data = await res.json();
  assertExists(data.error);
});

Deno.test("send-password-reset: invalid email format returns 500", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({ email: "not-valid", resetUrl: "https://designer-finder.com/reset" }),
  });
  assertEquals(res.status, 500);
  const data = await res.json();
  assertExists(data.error);
});
