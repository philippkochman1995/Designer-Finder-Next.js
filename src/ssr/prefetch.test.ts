// @vitest-environment node

import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fetchDesignersMock = vi.fn();
const fetchDesignerProfileMock = vi.fn();
const fetchSearchDesignersMock = vi.fn();
const fetchSharedListMock = vi.fn();

class MockSharedListNotFoundError extends Error {
  constructor() {
    super("SHARED_LIST_NOT_FOUND");
    this.name = "SharedListNotFoundError";
  }
}

vi.mock("@/data/designers", () => ({
  getDesignersQueryKey: (filters: unknown = {}) => ["designers", filters],
  fetchDesigners: (...args: unknown[]) => fetchDesignersMock(...args),
}));

vi.mock("@/data/designerProfile", () => ({
  getDesignerProfileQueryKey: (slugOrId: string | undefined) => ["designer-profile", slugOrId],
  fetchDesignerProfile: (...args: unknown[]) => fetchDesignerProfileMock(...args),
}));

vi.mock("@/data/searchDesigners", () => ({
  getSearchDesignersQueryKey: (query: string) => ["searchDesigners", query],
  fetchSearchDesigners: (...args: unknown[]) => fetchSearchDesignersMock(...args),
}));

vi.mock("@/data/sharedList", () => ({
  getSharedListQueryKey: (shareCode: string) => ["shared-list", shareCode],
  fetchSharedList: (...args: unknown[]) => fetchSharedListMock(...args),
  SharedListNotFoundError: MockSharedListNotFoundError,
}));

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

describe("prefetchPublicRouteData", () => {
  beforeEach(() => {
    fetchDesignersMock.mockReset();
    fetchDesignerProfileMock.mockReset();
    fetchSearchDesignersMock.mockReset();
    fetchSharedListMock.mockReset();
  });

  it("returns 404 for unknown routes", async () => {
    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");
    const result = await prefetchPublicRouteData({
      url: "/unbekannt",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(404);
  });

  it("prefetches designers for /designer and returns 200", async () => {
    fetchDesignersMock.mockResolvedValue([{ id: "d1" }]);

    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");
    const queryClient = createQueryClient();

    const result = await prefetchPublicRouteData({
      url: "/designer?profession=grafikdesign&awards=true",
      queryClient,
      supabase: {} as never,
    });

    expect(result.status).toBe(200);
    expect(fetchDesignersMock).toHaveBeenCalledTimes(1);
    expect(fetchDesignersMock).toHaveBeenCalledWith(
      {
        professions: ["grafikdesign"],
        showAwardWinners: true,
        bundeslaender: undefined,
        budgets: undefined,
        industries: undefined,
        showStudents: undefined,
      },
      expect.objectContaining({
        shuffleSeed: expect.any(Number),
      }),
    );

    const cachedDesigners = queryClient.getQueryCache().findAll({ queryKey: ["designers"] });
    expect(cachedDesigners.length).toBe(1);
  });

  it("prefetches designers for /designer/:categoryId and uses path category", async () => {
    fetchDesignersMock.mockResolvedValue([{ id: "d1" }]);

    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");

    const result = await prefetchPublicRouteData({
      url: "/designer/webdesign?profession=grafikdesign&awards=true",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(200);
    expect(fetchDesignersMock).toHaveBeenCalledTimes(1);
    expect(fetchDesignersMock).toHaveBeenCalledWith(
      {
        professions: ["webdesign"],
        showAwardWinners: true,
        bundeslaender: undefined,
        budgets: undefined,
        industries: undefined,
        showStudents: undefined,
      },
      expect.objectContaining({
        shuffleSeed: expect.any(Number),
      }),
    );
  });

  it("returns 404 for invalid /designer/:categoryId", async () => {
    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");

    const result = await prefetchPublicRouteData({
      url: "/designer/not-a-category",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(404);
    expect(fetchDesignersMock).not.toHaveBeenCalled();
  });

  it("prefetches designers for /designer/webdesign/:citySlug with mapped bundesland", async () => {
    fetchDesignersMock.mockResolvedValue([{ id: "d1" }]);

    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");

    const result = await prefetchPublicRouteData({
      url: "/designer/webdesign/graz",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(200);
    expect(fetchDesignersMock).toHaveBeenCalledTimes(1);
    expect(fetchDesignersMock).toHaveBeenCalledWith(
      {
        professions: ["webdesign"],
        bundeslaender: ["Steiermark"],
      },
      expect.objectContaining({
        shuffleSeed: expect.any(Number),
      }),
    );
  });

  it("prefetches designers for /designer/webdesign/wien with bundesland Wien", async () => {
    fetchDesignersMock.mockResolvedValue([{ id: "d1" }]);

    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");

    const result = await prefetchPublicRouteData({
      url: "/designer/webdesign/wien",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(200);
    expect(fetchDesignersMock).toHaveBeenCalledTimes(1);
    expect(fetchDesignersMock).toHaveBeenCalledWith(
      {
        professions: ["webdesign"],
        bundeslaender: ["Wien"],
      },
      expect.objectContaining({
        shuffleSeed: expect.any(Number),
      }),
    );
  });

  it("returns 404 for invalid /designer/webdesign/:citySlug", async () => {
    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");

    const result = await prefetchPublicRouteData({
      url: "/designer/webdesign/unbekannt",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(404);
    expect(fetchDesignersMock).not.toHaveBeenCalled();
  });

  it("returns 404 for /profil/:slug when profile is missing", async () => {
    fetchDesignerProfileMock.mockResolvedValue(null);

    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");
    const result = await prefetchPublicRouteData({
      url: "/profil/does-not-exist",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(404);
    expect(fetchDesignerProfileMock).toHaveBeenCalledWith("does-not-exist", expect.any(Object));
    expect(fetchDesignersMock).not.toHaveBeenCalled();
  });

  it("prefetches profile and similar designers for /profil/:slug", async () => {
    fetchDesignerProfileMock.mockResolvedValue({ profession: "grafikdesign" });
    fetchDesignersMock.mockResolvedValue([{ id: "d1" }, { id: "d2" }]);

    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");
    const result = await prefetchPublicRouteData({
      url: "/profil/max-muster",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(200);
    expect(fetchDesignerProfileMock).toHaveBeenCalledWith("max-muster", expect.any(Object));
    expect(fetchDesignersMock).toHaveBeenCalledWith(
      { professions: ["grafikdesign"] },
      expect.objectContaining({ shuffleSeed: expect.any(Number) }),
    );
  });

  it("prefetches search results only when q has at least 2 chars", async () => {
    fetchSearchDesignersMock.mockResolvedValue([]);

    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");

    const shortQuery = await prefetchPublicRouteData({
      url: "/suche?q=a",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    const longQuery = await prefetchPublicRouteData({
      url: "/suche?q=ab",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(shortQuery.status).toBe(200);
    expect(longQuery.status).toBe(200);
    expect(fetchSearchDesignersMock).toHaveBeenCalledTimes(1);
    expect(fetchSearchDesignersMock).toHaveBeenCalledWith("ab", expect.any(Object));
  });

  it("returns 404 for missing shared list", async () => {
    fetchSharedListMock.mockRejectedValue(new MockSharedListNotFoundError());

    const { prefetchPublicRouteData } = await import("@/ssr/prefetch");
    const result = await prefetchPublicRouteData({
      url: "/merkliste/s/notfound",
      queryClient: createQueryClient(),
      supabase: {} as never,
    });

    expect(result.status).toBe(404);
    expect(fetchSharedListMock).toHaveBeenCalledWith("notfound", expect.any(Object));
  });
});
