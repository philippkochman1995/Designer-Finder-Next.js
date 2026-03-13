import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { IndustryType } from "@/lib/constants";
import { fetchPublicProfiles } from "@/lib/fetchDesignerNames";

type ProfessionType = Database["public"]["Enums"]["profession_type"];
type BudgetLevelType = Database["public"]["Enums"]["budget_level_type"];

export interface PortfolioImage {
  url: string;
  industry: IndustryType;
}

type MembershipTierType = Database["public"]["Enums"]["membership_tier_type"];

export interface DesignerWithPortfolio {
  id: string;
  slug: string;
  name: string;
  avatarUrl: string | null;
  profession: ProfessionType;
  budget: BudgetLevelType;
  yearsExperience: string | null;
  experienceVerified: boolean;
  tagline: string | null;
  street: string | null;
  bundesland: string | null;
  isVerified: boolean;
  isAwardWinner: boolean;
  isStudent: boolean;
  portfolioImages: PortfolioImage[];
  website: string | null;
  membershipTier: MembershipTierType;
  city: string | null;
}

// Session-Seed für stabile Sortierung (nur bei Browser-Refresh neu)
function getSessionShuffleSeed(): number {
  if (typeof window === "undefined") {
    const day = new Date().toISOString().slice(0, 10).replaceAll("-", "");
    return Number(day);
  }

  const key = "designer_shuffle_seed";
  const stored = sessionStorage.getItem(key);

  // Bei echtem Page-Load (reload) oder wenn noch kein Seed existiert: neuen generieren
  const navEntry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const isHardRefresh = navEntry?.type === "reload";

  if (!stored || isHardRefresh) {
    const newSeed = Date.now();
    sessionStorage.setItem(key, String(newSeed));
    return newSeed;
  }

  return parseInt(stored, 10);
}

// Seeded Random für konsistente Reihenfolge
function seededRandom(seed: number): () => number {
  let currentSeed = seed;
  return () => {
    currentSeed = (currentSeed * 1103515245 + 12345) & 0x7fffffff;
    return currentSeed / 0x7fffffff;
  };
}

// Fisher-Yates Shuffle mit Seed für reproduzierbare Reihenfolge
function shuffleArrayWithSeed<T>(array: T[], seed: number): T[] {
  const shuffled = [...array];
  const random = seededRandom(seed);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

interface UseDesignersFilters {
  professions?: ProfessionType[];
  bundeslaender?: string[];
  budgets?: BudgetLevelType[];
  industries?: IndustryType[];
  showAwardWinners?: boolean;
  showStudents?: boolean;
}

export async function fetchDesigners(filters: UseDesignersFilters): Promise<DesignerWithPortfolio[]> {
  // Step 1: If industry filter is active, find matching designer IDs first
  let designerIdsWithMatchingIndustries: string[] | null = null;

  if (filters.industries && filters.industries.length > 0) {
    const { data: matchingImages, error: industryError } = await supabase
      .from("portfolio_images")
      .select("designer_id")
      .in("industry", filters.industries);

    if (industryError) throw industryError;

    // Get unique designer IDs
    designerIdsWithMatchingIndustries = [...new Set(matchingImages?.map((img) => img.designer_id) || [])];

    // If no designers match the industry filter, return empty array
    if (designerIdsWithMatchingIndustries.length === 0) {
      return [];
    }
  }

  // Step 2: Build main query for designer profiles
  let query = supabase
    .from("designer_profiles")
    .select(
      `
      id,
      slug,
      profession,
      budget_level,
      years_experience,
      experience_verified,
      tagline,
      street,
      bundesland,
      is_verified,
      is_award_winner,
      is_student,
      show_student,
      show_award_winner,
      website,
      user_id,
      membership_tier,
      city
    `,
    )
    .eq("is_visible", true);

  // Apply profession filter
  if (filters.professions && filters.professions.length > 0) {
    query = query.in("profession", filters.professions);
  }

  // Apply bundesland filter
  if (filters.bundeslaender && filters.bundeslaender.length > 0) {
    query = query.in("bundesland", filters.bundeslaender);
  }

  // Apply budget filter
  if (filters.budgets && filters.budgets.length > 0) {
    query = query.in("budget_level", filters.budgets);
  }

  // Apply industry filter (via IDs from step 1)
  if (designerIdsWithMatchingIndustries) {
    query = query.in("id", designerIdsWithMatchingIndustries);
  }

  // Apply award winner filter (only show if badge is visible)
  if (filters.showAwardWinners) {
    query = query.eq("is_award_winner", true).eq("show_award_winner", true);
  }

  // Apply student filter (only show if badge is visible)
  if (filters.showStudents) {
    query = query.eq("is_student", true).eq("show_student", true);
  }

  const { data: designers, error: designersError } = await query.order("id", { ascending: true });

  if (designersError) throw designersError;
  if (!designers || designers.length === 0) return [];

  // Step 3: Load portfolio images for all returned designers
  const designerIds = designers.map((d) => d.id);

  const { data: portfolioImages, error: imagesError } = await supabase
    .from("portfolio_images")
    .select("designer_id, image_url, industry")
    .in("designer_id", designerIds)
    .order("display_order", { ascending: true });

  if (imagesError) throw imagesError;

  // Group images by designer (as objects with url and industry)
  const imagesByDesigner = (portfolioImages || []).reduce(
    (acc, img) => {
      if (!acc[img.designer_id]) {
        acc[img.designer_id] = [];
      }
      acc[img.designer_id].push({
        url: img.image_url,
        industry: img.industry as IndustryType,
      });
      return acc;
    },
    {} as Record<string, PortfolioImage[]>,
  );

  // Step 4: Sort images if industry filter is active
  const activeIndustries = filters.industries || [];

  if (activeIndustries.length > 0) {
    for (const designerId of Object.keys(imagesByDesigner)) {
      const images = imagesByDesigner[designerId];
      const matchingImages = images.filter((img) => activeIndustries.includes(img.industry));
      const otherImages = images.filter((img) => !activeIndustries.includes(img.industry));
      imagesByDesigner[designerId] = [...matchingImages, ...otherImages];
    }
  }

  // Step 5: Fetch public profile names via secure RPC
  const userIds = designers.map((d) => d.user_id);
  const profileMap = await fetchPublicProfiles(userIds);

  // Step 6: Transform data to match frontend interface
  const transformedDesigners = designers.map((d) => ({
    id: d.id,
    slug: d.slug || d.id,
    name: profileMap[d.user_id]?.full_name || "Unbekannt",
    avatarUrl: profileMap[d.user_id]?.avatar_url || null,
    profession: d.profession,
    budget: d.budget_level,
    yearsExperience: d.years_experience,
    experienceVerified: d.experience_verified,
    tagline: d.tagline,
    street: d.street,
    bundesland: d.bundesland,
    isVerified: d.is_verified,
    isAwardWinner: d.is_award_winner && (d as any).show_award_winner !== false,
    isStudent: d.is_student && (d as any).show_student !== false,
    portfolioImages: imagesByDesigner[d.id] || [],
    website: d.website,
    membershipTier: d.membership_tier,
    city: d.city || null,
  }));

  // Step 7: Shuffle within tier groups using session seed - paid accounts first, then free
  const seed = getSessionShuffleSeed();
  const paidDesigners = transformedDesigners.filter((d) => d.membershipTier !== "free");
  const freeDesigners = transformedDesigners.filter((d) => d.membershipTier === "free");

  return [...shuffleArrayWithSeed(paidDesigners, seed), ...shuffleArrayWithSeed(freeDesigners, seed + 1)];
}

export function useDesigners(filters: UseDesignersFilters = {}) {
  return useQuery({
    queryKey: ["designers", filters],
    queryFn: () => fetchDesigners(filters),
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
}
