import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import type { IndustryType } from '@/lib/constants';
import { fetchPublicProfiles } from '@/lib/fetchDesignerNames';

type ProfessionType = Database['public']['Enums']['profession_type'];
type BudgetLevelType = Database['public']['Enums']['budget_level_type'];
type MembershipTierType = Database['public']['Enums']['membership_tier_type'];

export interface PortfolioImageDetail {
  id: string;
  url: string;
  industry: IndustryType;
  title: string | null;
  description: string | null;
  displayOrder: number;
}

export interface DesignerProfile {
  id: string;
  slug: string;
  name: string;
  avatarUrl: string | null;
  profession: ProfessionType;
  budget: BudgetLevelType;
  yearsExperience: string | null;
  experienceVerified: boolean;
  tagline: string | null;
  bio: string | null;
  street: string | null;
  city: string | null;
  postalCode: string | null;
  bundesland: string | null;
  website: string | null;
  isVerified: boolean;
  isAwardWinner: boolean;
  isStudent: boolean;
  membershipTier: MembershipTierType;
  portfolioImages: PortfolioImageDetail[];
}

// UUID regex for backward compatibility
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function fetchDesignerProfile(slugOrId: string): Promise<DesignerProfile | null> {
  const isUuid = UUID_RE.test(slugOrId);

  // Fetch designer profile by slug or id
  let query = supabase
    .from('designer_profiles')
    .select(`
      id,
      slug,
      profession,
      budget_level,
      years_experience,
      experience_verified,
      tagline,
      bio,
      street,
      city,
      postal_code,
      bundesland,
      website,
      is_verified,
      is_award_winner,
      is_student,
      show_student,
      show_award_winner,
      membership_tier,
      user_id
    `)
    .eq('is_visible', true);

  if (isUuid) {
    query = query.eq('id', slugOrId);
  } else {
    query = query.eq('slug', slugOrId);
  }

  const { data: designer, error: designerError } = await query.maybeSingle();

  if (designerError) throw designerError;
  if (!designer) return null;

  // Fetch public profile info (name, avatar) via secure RPC
  const profileMap = await fetchPublicProfiles([designer.user_id]);
  const profileInfo = profileMap[designer.user_id];

  // Fetch portfolio images
  const { data: images, error: imagesError } = await supabase
    .from('portfolio_images')
    .select('id, image_url, industry, title, description, display_order')
    .eq('designer_id', designer.id)
    .order('display_order', { ascending: true });

  if (imagesError) throw imagesError;

  return {
    id: designer.id,
    slug: designer.slug || designer.id,
    name: profileInfo?.full_name || 'Unbekannt',
    avatarUrl: profileInfo?.avatar_url || null,
    profession: designer.profession,
    budget: designer.budget_level,
    yearsExperience: designer.years_experience,
    experienceVerified: designer.experience_verified,
    tagline: designer.tagline,
    bio: designer.bio,
    street: designer.street,
    city: designer.city,
    postalCode: designer.postal_code,
    bundesland: designer.bundesland,
    website: designer.website,
    isVerified: designer.is_verified,
    isAwardWinner: designer.is_award_winner && (designer as any).show_award_winner !== false,
    isStudent: designer.is_student && (designer as any).show_student !== false,
    membershipTier: designer.membership_tier,
    portfolioImages: (images || []).map(img => ({
      id: img.id,
      url: img.image_url,
      industry: img.industry as IndustryType,
      title: img.title,
      description: img.description,
      displayOrder: img.display_order,
    })),
  };
}

export function useDesignerProfile(slugOrId: string | undefined) {
  return useQuery({
    queryKey: ['designer-profile', slugOrId],
    queryFn: () => (slugOrId ? fetchDesignerProfile(slugOrId) : Promise.resolve(null)),
    enabled: !!slugOrId,
    staleTime: 5 * 60 * 1000,
  });
}
