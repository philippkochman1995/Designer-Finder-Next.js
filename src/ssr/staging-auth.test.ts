// @vitest-environment node

import { describe, expect, it } from "vitest";

import {
  isAuthorizedRequest,
  isHealthcheckPath,
  isStagingAuthEnabled,
  sendUnauthorized,
} from "../../server/auth.mjs";

function toBasicHeader(user: string, pass: string): string {
  return `Basic ${Buffer.from(`${user}:${pass}`, "utf8").toString("base64")}`;
}

describe("staging auth helpers", () => {
  it("detects health check route", () => {
    expect(isHealthcheckPath("/healthz")).toBe(true);
    expect(isHealthcheckPath("/healthz?check=1")).toBe(true);
    expect(isHealthcheckPath("/")).toBe(false);
  });

  it("enables auth only if both env values are present", () => {
    expect(isStagingAuthEnabled({})).toBe(false);
    expect(isStagingAuthEnabled({ STAGING_BASIC_AUTH_USER: "user" })).toBe(false);
    expect(isStagingAuthEnabled({ STAGING_BASIC_AUTH_PASS: "pass" })).toBe(false);
    expect(
      isStagingAuthEnabled({
        STAGING_BASIC_AUTH_USER: "user",
        STAGING_BASIC_AUTH_PASS: "pass",
      }),
    ).toBe(true);
  });

  it("allows all requests when auth is disabled", () => {
    expect(isAuthorizedRequest(undefined, {})).toBe(true);
  });

  it("rejects unauthenticated requests when auth is enabled", () => {
    const env = {
      STAGING_BASIC_AUTH_USER: "alice",
      STAGING_BASIC_AUTH_PASS: "secret",
    };

    expect(isAuthorizedRequest(undefined, env)).toBe(false);
    expect(isAuthorizedRequest("Bearer token", env)).toBe(false);
  });

  it("accepts valid basic auth credentials", () => {
    const env = {
      STAGING_BASIC_AUTH_USER: "alice",
      STAGING_BASIC_AUTH_PASS: "secret",
    };

    expect(isAuthorizedRequest(toBasicHeader("alice", "secret"), env)).toBe(true);
    expect(isAuthorizedRequest(toBasicHeader("alice", "wrong"), env)).toBe(false);
    expect(isAuthorizedRequest(toBasicHeader("bob", "secret"), env)).toBe(false);
  });

  it("returns proper 401 response headers", () => {
    const response = {
      statusCode: 200,
      headers: new Map<string, string>(),
      body: "",
      setHeader(key: string, value: string) {
        this.headers.set(key, value);
      },
      end(payload: string) {
        this.body = payload;
      },
    };

    sendUnauthorized(response as never);

    expect(response.statusCode).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toContain("Basic realm=");
    expect(response.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(response.body).toBe("Authentication required");
  });
});
