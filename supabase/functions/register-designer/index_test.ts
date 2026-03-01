import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { assertEquals } from "https://deno.land/std@0.224.0/assert/assert_equals.ts";
import { assertExists } from "https://deno.land/std@0.224.0/assert/assert_exists.ts";

const SUPABASE_URL = Deno.env.get("VITE_SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("VITE_SUPABASE_PUBLISHABLE_KEY")!;
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/register-designer`;

Deno.test("register-designer: OPTIONS returns 200 (CORS)", async () => {
  const res = await fetch(FUNCTION_URL, { method: "OPTIONS" });
  assertEquals(res.status, 200);
  await res.text();
});

Deno.test("register-designer: missing email returns 400", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({ password: "Test1234!" }),
  });
  assertEquals(res.status, 400);
  const data = await res.json();
  assertEquals(data.code, "INVALID_EMAIL");
});

Deno.test("register-designer: invalid email format returns 400", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({ email: "not-an-email", password: "Test1234!" }),
  });
  assertEquals(res.status, 400);
  const data = await res.json();
  assertEquals(data.code, "INVALID_EMAIL");
});

Deno.test("register-designer: weak password (no uppercase) returns 400", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({ email: "test@example.com", password: "test1234!" }),
  });
  assertEquals(res.status, 400);
  const data = await res.json();
  assertEquals(data.code, "WEAK_PASSWORD");
});

Deno.test("register-designer: weak password (too short) returns 400", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({ email: "test@example.com", password: "Ab1!" }),
  });
  assertEquals(res.status, 400);
  const data = await res.json();
  assertEquals(data.code, "WEAK_PASSWORD");
});

Deno.test("register-designer: SQL injection in email is rejected", async () => {
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY },
    body: JSON.stringify({ email: "'; DROP TABLE profiles; --", password: "Test1234!" }),
  });
  // Must not return 200 — any error status (400 or 403) means injection was blocked
  const isBlocked = res.status === 400 || res.status === 403 || res.status === 500;
  assertEquals(isBlocked, true);
  await res.text();
});
