import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { DesignerWithPortfolio, PortfolioImage } from './useDesigners';
import type { IndustryType } from '@/lib/constants';

async function searchDesigners(query: string): Promise<DesignerWithPortfolio[]> {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const searchTerm = query.trim();
  const wildcardTerm = `%${searchTerm}%`;

  // Search in designer_profiles and profiles using ILIKE
  const { data: designers, error: designersError } = await supabase
    .from('designer_profiles')
    .select(`
      id,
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
      website,
      user_id,
      membership_tier,
      bio,
      city,
      profiles!inner(full_name)
    `)
    .eq('is_visible', true)
    .or(`tagline.ilike.${wildcardTerm},bio.ilike.${wildcardTerm},bundesland.ilike.${wildcardTerm},city.ilike.${wildcardTerm}`);

  if (designersError) throw designersError;
  
  // Also search by name in profiles table (separate query due to OR limitation)
  const { data: designersByName, error: nameError } = await supabase
    .from('designer_profiles')
    .select(`
      id,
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
      website,
      user_id,
      membership_tier,
      bio,
      city,
      profiles!inner(full_name)
    `)
    .eq('is_visible', true)
    .ilike('profiles.full_name', wildcardTerm);

  if (nameError) throw nameError;

  // Merge and deduplicate results
  const allDesigners = [...(designers || []), ...(designersByName || [])];
  const uniqueDesigners = allDesigners.filter(
    (designer, index, self) => index === self.findIndex(d => d.id === designer.id)
  );

  if (uniqueDesigners.length === 0) return [];

  // Load portfolio images for all returned designers
  const designerIds = uniqueDesigners.map(d => d.id);
  
  const { data: portfolioImages, error: imagesError } = await supabase
    .from('portfolio_images')
    .select('designer_id, image_url, industry')
    .in('designer_id', designerIds)
    .order('display_order', { ascending: true });

  if (imagesError) throw imagesError;

  // Group images by designer
  const imagesByDesigner = (portfolioImages || []).reduce((acc, img) => {
    if (!acc[img.designer_id]) {
      acc[img.designer_id] = [];
    }
    acc[img.designer_id].push({
      url: img.image_url,
      industry: img.industry as IndustryType,
    });
    return acc;
  }, {} as Record<string, PortfolioImage[]>);

  // Transform data to match frontend interface
  return uniqueDesigners.map(d => ({
    id: d.id,
    name: (d.profiles as { full_name: string | null })?.full_name || 'Unbekannt',
    profession: d.profession,
    budget: d.budget_level,
    yearsExperience: d.years_experience,
    experienceVerified: d.experience_verified,
    tagline: d.tagline,
    street: d.street,
    bundesland: d.bundesland,
    isVerified: d.is_verified,
    isAwardWinner: d.is_award_winner,
    isStudent: d.is_student,
    portfolioImages: imagesByDesigner[d.id] || [],
    website: d.website,
    membershipTier: d.membership_tier,
  }));
}

export function useSearchDesigners(query: string) {
  return useQuery({
    queryKey: ['searchDesigners', query],
    queryFn: () => searchDesigners(query),
    enabled: query.trim().length >= 2,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
}
