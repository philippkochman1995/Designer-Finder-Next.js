import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { assertEquals } from "https://deno.land/std@0.224.0/assert/assert_equals.ts";
import { assertExists } from "https://deno.land/std@0.224.0/assert/assert_exists.ts";

const SUPABASE_URL = Deno.env.get("VITE_SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("VITE_SUPABASE_PUBLISHABLE_KEY")!;
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/notify-contact-request`;

Deno.test("notify-contact-request: OPTIONS returns 200 (CORS)", async () => {
  const res = await fetch(FUNCTION_URL, { method: "OPTIONS" });
  assertEquals(res.status, 200);
  await res.text();
});

Deno.test("notify-contact-request: missing contactRequestId returns 500", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({}),
  });
  assertEquals(res.status, 500);
  const data = await res.json();
  assertEquals(data.success, false);
});

Deno.test("notify-contact-request: non-existent ID returns 500", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({ contactRequestId: "00000000-0000-0000-0000-000000000000" }),
  });
  assertEquals(res.status, 500);
  const data = await res.json();
  assertEquals(data.success, false);
});
