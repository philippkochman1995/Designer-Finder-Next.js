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

async function fetchDesignerProfile(id: string): Promise<DesignerProfile | null> {
  // Fetch designer profile with joined profile data
  const { data: designer, error: designerError } = await supabase
    .from('designer_profiles')
    .select(`
      id,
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
      membership_tier,
      user_id
    `)
    .eq('id', id)
    .eq('is_visible', true)
    .maybeSingle();

  if (designerError) throw designerError;
  if (!designer) return null;

  // Fetch public profile info (name, avatar) via secure RPC
  const profileMap = await fetchPublicProfiles([designer.user_id]);
  const profileInfo = profileMap[designer.user_id];

  // Fetch portfolio images
  const { data: images, error: imagesError } = await supabase
    .from('portfolio_images')
    .select('id, image_url, industry, title, description, display_order')
    .eq('designer_id', id)
    .order('display_order', { ascending: true });

  if (imagesError) throw imagesError;

  return {
    id: designer.id,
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
    isAwardWinner: designer.is_award_winner,
    isStudent: designer.is_student,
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

export function useDesignerProfile(id: string | undefined) {
  return useQuery({
    queryKey: ['designer-profile', id],
    queryFn: () => (id ? fetchDesignerProfile(id) : Promise.resolve(null)),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}
