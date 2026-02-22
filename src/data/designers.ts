import type { SupabaseClient } from "@supabase/supabase-js";

import { supabase as browserSupabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { fetchPublicProfiles } from "@/lib/fetchDesignerNames";
import type { IndustryType } from "@/lib/constants";

type ProfessionType = Database["public"]["Enums"]["profession_type"];
type BudgetLevelType = Database["public"]["Enums"]["budget_level_type"];
type MembershipTierType = Database["public"]["Enums"]["membership_tier_type"];

export interface PortfolioImage {
  url: string;
  industry: IndustryType;
}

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

export interface UseDesignersFilters {
  professions?: ProfessionType[];
  bundeslaender?: string[];
  budgets?: BudgetLevelType[];
  industries?: IndustryType[];
  showAwardWinners?: boolean;
  showStudents?: boolean;
}

interface FetchDesignersOptions {
  supabase?: SupabaseClient<Database>;
  shuffleSeed?: number;
}

function getBrowserSessionShuffleSeed(): number {
  const key = "designer_shuffle_seed";

  try {
    const stored = window.sessionStorage.getItem(key);

    const navEntry = window.performance
      .getEntriesByType("navigation")
      .at(0) as PerformanceNavigationTiming | undefined;
    const isHardRefresh = navEntry?.type === "reload";

    if (!stored || isHardRefresh) {
      const newSeed = Date.now();
      window.sessionStorage.setItem(key, String(newSeed));
      return newSeed;
    }

    return parseInt(stored, 10);
  } catch {
    return Date.now();
  }
}

function resolveShuffleSeed(explicitSeed?: number): number {
  if (typeof explicitSeed === "number" && Number.isFinite(explicitSeed)) {
    return explicitSeed;
  }

  if (typeof window === "undefined") {
    return 1;
  }

  return getBrowserSessionShuffleSeed();
}

function seededRandom(seed: number): () => number {
  let currentSeed = seed;
  return () => {
    currentSeed = (currentSeed * 1103515245 + 12345) & 0x7fffffff;
    return currentSeed / 0x7fffffff;
  };
}

function shuffleArrayWithSeed<T>(array: T[], seed: number): T[] {
  const shuffled = [...array];
  const random = seededRandom(seed);
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function getDesignersQueryKey(filters: UseDesignersFilters = {}) {
  return ["designers", filters] as const;
}

export async function fetchDesigners(
  filters: UseDesignersFilters = {},
  options: FetchDesignersOptions = {},
): Promise<DesignerWithPortfolio[]> {
  const supabase = options.supabase ?? browserSupabase;

  let designerIdsWithMatchingIndustries: string[] | null = null;

  if (filters.industries && filters.industries.length > 0) {
    const { data: matchingImages, error: industryError } = await supabase
      .from("portfolio_images")
      .select("designer_id")
      .in("industry", filters.industries);

    if (industryError) throw industryError;

    designerIdsWithMatchingIndustries = [...new Set(matchingImages?.map((img) => img.designer_id) || [])];

    if (designerIdsWithMatchingIndustries.length === 0) {
      return [];
    }
  }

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

  if (filters.professions && filters.professions.length > 0) {
    query = query.in("profession", filters.professions);
  }

  if (filters.bundeslaender && filters.bundeslaender.length > 0) {
    query = query.in("bundesland", filters.bundeslaender);
  }

  if (filters.budgets && filters.budgets.length > 0) {
    query = query.in("budget_level", filters.budgets);
  }

  if (designerIdsWithMatchingIndustries) {
    query = query.in("id", designerIdsWithMatchingIndustries);
  }

  if (filters.showAwardWinners) {
    query = query.eq("is_award_winner", true).eq("show_award_winner", true);
  }

  if (filters.showStudents) {
    query = query.eq("is_student", true).eq("show_student", true);
  }

  const { data: designers, error: designersError } = await query.order("id", { ascending: true });

  if (designersError) throw designersError;
  if (!designers || designers.length === 0) return [];

  const designerIds = designers.map((d) => d.id);

  const { data: portfolioImages, error: imagesError } = await supabase
    .from("portfolio_images")
    .select("designer_id, image_url, industry")
    .in("designer_id", designerIds)
    .order("display_order", { ascending: true });

  if (imagesError) throw imagesError;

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

  const activeIndustries = filters.industries || [];

  if (activeIndustries.length > 0) {
    for (const designerId of Object.keys(imagesByDesigner)) {
      const images = imagesByDesigner[designerId];
      const matchingImages = images.filter((img) => activeIndustries.includes(img.industry));
      const otherImages = images.filter((img) => !activeIndustries.includes(img.industry));
      imagesByDesigner[designerId] = [...matchingImages, ...otherImages];
    }
  }

  const userIds = designers.map((d) => d.user_id);
  const profileMap = await fetchPublicProfiles(userIds, supabase);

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
    isAwardWinner: d.is_award_winner && (d as { show_award_winner?: boolean }).show_award_winner !== false,
    isStudent: d.is_student && (d as { show_student?: boolean }).show_student !== false,
    portfolioImages: imagesByDesigner[d.id] || [],
    website: d.website,
    membershipTier: d.membership_tier,
    city: d.city || null,
  }));

  const seed = resolveShuffleSeed(options.shuffleSeed);
  const paidDesigners = transformedDesigners.filter((d) => d.membershipTier !== "free");
  const freeDesigners = transformedDesigners.filter((d) => d.membershipTier === "free");

  return [...shuffleArrayWithSeed(paidDesigners, seed), ...shuffleArrayWithSeed(freeDesigners, seed + 1)];
}
