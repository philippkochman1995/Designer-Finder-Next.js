import type { SupabaseClient } from "@supabase/supabase-js";
import type { QueryClient } from "@tanstack/react-query";

import {
  fetchDesigners,
  getDesignersQueryKey,
  type UseDesignersFilters,
} from "@/data/designers";
import { fetchDesignerProfile, getDesignerProfileQueryKey } from "@/data/designerProfile";
import { fetchSearchDesigners, getSearchDesignersQueryKey } from "@/data/searchDesigners";
import {
  fetchSharedList,
  getSharedListQueryKey,
  SharedListNotFoundError,
} from "@/data/sharedList";
import type { Database } from "@/integrations/supabase/types";
import { PROFESSIONS, type IndustryType } from "@/lib/constants";
import { getWebdesignCityLandingBySlug } from "@/lib/webdesignCityLanding";

type ProfessionType = Database["public"]["Enums"]["profession_type"];
type BudgetLevelType = Database["public"]["Enums"]["budget_level_type"];

interface PrefetchPublicRouteDataArgs {
  url: string;
  queryClient: QueryClient;
  supabase: SupabaseClient<Database>;
}

const KNOWN_EXACT_ROUTES = new Set([
  "/",
  "/designer",
  "/merkliste",
  "/login",
  "/registrieren",
  "/confirm-email",
  "/passwort-vergessen",
  "/passwort-zuruecksetzen",
  "/suche",
  "/preise",
  "/so-funktionierts",
  "/warum-designerfinder",
]);
const VALID_PROFESSION_IDS = new Set(PROFESSIONS.map((profession) => profession.id));

function normalizePathname(pathname: string): string {
  if (pathname !== "/" && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function isProfilePath(pathname: string): boolean {
  return /^\/profil\/[^/]+$/.test(pathname);
}

function isSharedListPath(pathname: string): boolean {
  return /^\/merkliste\/s\/[^/]+$/.test(pathname);
}

function isDashboardPath(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

function getCategoryIdFromPath(pathname: string): string | null {
  const match = /^\/designer\/([^/]+)$/.exec(pathname);
  if (!match) return null;

  return decodeURIComponent(match[1]);
}

function getWebdesignCityFromPath(pathname: string): string | null {
  const match = /^\/designer\/webdesign\/([^/]+)$/.exec(pathname);
  if (!match) return null;

  return decodeURIComponent(match[1]).toLowerCase();
}

function isKnownPath(pathname: string): boolean {
  const categoryId = getCategoryIdFromPath(pathname);
  const webdesignCity = getWebdesignCityFromPath(pathname);

  return (
    KNOWN_EXACT_ROUTES.has(pathname) ||
    categoryId !== null ||
    webdesignCity !== null ||
    isProfilePath(pathname) ||
    isSharedListPath(pathname) ||
    isDashboardPath(pathname)
  );
}

function parseCsvList(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function parseDesignersFilters(searchParams: URLSearchParams): UseDesignersFilters {
  const professions = parseCsvList(searchParams.get("profession")) as ProfessionType[];
  const bundeslaender = parseCsvList(searchParams.get("bundesland"));
  const budgets = parseCsvList(searchParams.get("budget")) as BudgetLevelType[];
  const industries = parseCsvList(searchParams.get("industry")) as IndustryType[];

  return {
    professions: professions.length > 0 ? professions : undefined,
    bundeslaender: bundeslaender.length > 0 ? bundeslaender : undefined,
    budgets: budgets.length > 0 ? budgets : undefined,
    industries: industries.length > 0 ? industries : undefined,
    showAwardWinners: searchParams.get("awards") === "true" || undefined,
    showStudents: searchParams.get("students") === "true" || undefined,
  };
}

function deterministicSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }

  return Math.abs(hash) + 1;
}

async function prefetchDesignersQuery(
  queryClient: QueryClient,
  filters: UseDesignersFilters,
  supabase: SupabaseClient<Database>,
  seedInput: string,
): Promise<void> {
  const seed = deterministicSeed(seedInput);

  await queryClient.prefetchQuery({
    queryKey: getDesignersQueryKey(filters),
    queryFn: () => fetchDesigners(filters, { supabase, shuffleSeed: seed }),
  });
}

export async function prefetchPublicRouteData({
  url,
  queryClient,
  supabase,
}: PrefetchPublicRouteDataArgs): Promise<{ status: number }> {
  const parsedUrl = new URL(url, "http://localhost");
  const pathname = normalizePathname(parsedUrl.pathname);

  if (!isKnownPath(pathname)) {
    return { status: 404 };
  }

  if (pathname === "/") {
    await prefetchDesignersQuery(queryClient, {}, supabase, pathname);
    return { status: 200 };
  }

  if (pathname === "/designer") {
    const filters = parseDesignersFilters(parsedUrl.searchParams);
    await prefetchDesignersQuery(queryClient, filters, supabase, `${pathname}${parsedUrl.search}`);
    return { status: 200 };
  }

  const categoryId = getCategoryIdFromPath(pathname);
  if (categoryId !== null) {
    if (!VALID_PROFESSION_IDS.has(categoryId as ProfessionType)) {
      return { status: 404 };
    }

    const filters = parseDesignersFilters(parsedUrl.searchParams);
    await prefetchDesignersQuery(
      queryClient,
      {
        ...filters,
        professions: [categoryId as ProfessionType],
      },
      supabase,
      `${pathname}${parsedUrl.search}`,
    );
    return { status: 200 };
  }

  const webdesignCity = getWebdesignCityFromPath(pathname);
  if (webdesignCity !== null) {
    const landing = getWebdesignCityLandingBySlug(webdesignCity);
    if (!landing) {
      return { status: 404 };
    }

    await prefetchDesignersQuery(
      queryClient,
      {
        professions: ["webdesign"],
        bundeslaender: [landing.bundesland],
      },
      supabase,
      `${pathname}${parsedUrl.search}`,
    );
    return { status: 200 };
  }

  if (isProfilePath(pathname)) {
    const slug = decodeURIComponent(pathname.slice("/profil/".length));

    const designer = await queryClient.fetchQuery({
      queryKey: getDesignerProfileQueryKey(slug),
      queryFn: () => fetchDesignerProfile(slug, { supabase }),
    });

    if (!designer) {
      return { status: 404 };
    }

    await prefetchDesignersQuery(
      queryClient,
      { professions: [designer.profession] },
      supabase,
      `${pathname}:similar:${designer.profession}`,
    );

    return { status: 200 };
  }

  if (pathname === "/suche") {
    const query = parsedUrl.searchParams.get("q")?.trim() ?? "";
    if (query.length >= 2) {
      await queryClient.prefetchQuery({
        queryKey: getSearchDesignersQueryKey(query),
        queryFn: () => fetchSearchDesigners(query, { supabase }),
      });
    }

    return { status: 200 };
  }

  if (isSharedListPath(pathname)) {
    const shareCode = decodeURIComponent(pathname.slice("/merkliste/s/".length));

    try {
      await queryClient.fetchQuery({
        queryKey: getSharedListQueryKey(shareCode),
        queryFn: () => fetchSharedList(shareCode, { supabase }),
      });
      return { status: 200 };
    } catch (error) {
      if (error instanceof SharedListNotFoundError) {
        return { status: 404 };
      }

      throw error;
    }
  }

  // Known routes without SSR data prefetch (dashboard/auth/favorites/static pages)
  return { status: 200 };
}
