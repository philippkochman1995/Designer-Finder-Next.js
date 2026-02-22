// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

const prefetchPublicRouteDataMock = vi.fn();

vi.mock("@/ssr/prefetch", () => ({
  prefetchPublicRouteData: (...args: unknown[]) => prefetchPublicRouteDataMock(...args),
}));

vi.mock("@/integrations/supabase/server", () => ({
  createServerSupabaseClient: () => ({ mocked: true }),
}));

vi.mock("@/app/AppRoutes", async () => {
  const React = await import("react");
  const { Helmet } = await import("react-helmet-async");

  const AppRoutes = () =>
    React.createElement(
      React.Fragment,
      null,
      React.createElement(
        Helmet,
        null,
        React.createElement("title", null, "SSR Test Title"),
        React.createElement("meta", {
          name: "description",
          content: "SSR Test Description",
        }),
      ),
      React.createElement("main", null, "SSR Test Body"),
    );

  return { AppRoutes };
});

describe("entry-server render", () => {
  beforeEach(() => {
    vi.resetModules();
    prefetchPublicRouteDataMock.mockReset();
  });

  it("returns SSR html + head and propagates status", async () => {
    prefetchPublicRouteDataMock.mockResolvedValue({ status: 404 });

    const { render } = await import("@/entry-server");
    const result = await render("/profil/not-found", { origin: "https://designer-finder.com" });

    expect(prefetchPublicRouteDataMock).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "/profil/not-found",
        queryClient: expect.any(Object),
        supabase: expect.any(Object),
      }),
    );

    expect(result.status).toBe(404);
    expect(result.appHtml).toContain("SSR Test Body");
    expect(result.head).toContain("SSR Test Title");
    expect(result.head).toContain("SSR Test Description");
    expect(result.dehydratedState).toBeDefined();
  });

  it("returns 200 when prefetch returns 200", async () => {
    prefetchPublicRouteDataMock.mockResolvedValue({ status: 200 });

    const { render } = await import("@/entry-server");
    const result = await render("/", {});

    expect(result.status).toBe(200);
  });
});
