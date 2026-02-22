import type { SupabaseClient } from "@supabase/supabase-js";

import { supabase as browserSupabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { IndustryType } from "@/lib/constants";
import { fetchPublicProfiles } from "@/lib/fetchDesignerNames";

import type { DesignerWithPortfolio, PortfolioImage } from "./designers";

interface FetchSharedListOptions {
  supabase?: SupabaseClient<Database>;
}

export class SharedListNotFoundError extends Error {
  constructor() {
    super("SHARED_LIST_NOT_FOUND");
    this.name = "SharedListNotFoundError";
  }
}

export function getSharedListQueryKey(shareCode: string) {
  return ["shared-list", shareCode] as const;
}

export async function fetchSharedList(
  shareCode: string,
  options: FetchSharedListOptions = {},
): Promise<DesignerWithPortfolio[]> {
  const supabase = options.supabase ?? browserSupabase;

  const { data: sharedList, error: listError } = await supabase
    .from("shared_lists")
    .select("designer_ids")
    .eq("share_code", shareCode)
    .maybeSingle();

  if (listError) throw listError;
  if (!sharedList) throw new SharedListNotFoundError();

  const designerIds = sharedList.designer_ids as string[];
  if (designerIds.length === 0) return [];

  const { data: designers, error: designersError } = await supabase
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
      membership_tier
    `,
    )
    .in("id", designerIds)
    .eq("is_visible", true);

  if (designersError) throw designersError;
  if (!designers || designers.length === 0) return [];

  const { data: portfolioImages, error: imagesError } = await supabase
    .from("portfolio_images")
    .select("designer_id, image_url, industry")
    .in("designer_id", designers.map((d) => d.id))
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

  const userIds = designers.map((d) => d.user_id);
  const profileMap = await fetchPublicProfiles(userIds, supabase);

  return designers.map((d) => ({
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
    city: (d as { city?: string | null }).city || null,
  }));
}
