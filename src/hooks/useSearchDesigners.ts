import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { DesignerWithPortfolio, PortfolioImage } from './useDesigners';
import type { IndustryType } from '@/lib/constants';
import { fetchPublicProfiles } from '@/lib/fetchDesignerNames';

export async function searchDesigners(query: string): Promise<DesignerWithPortfolio[]> {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const searchTerm = query.trim();

  // Use pg_trgm fuzzy search function for name-only search
  const { data: searchResults, error: searchError } = await supabase
    .rpc('search_designers_by_name', { search_term: searchTerm });

  if (searchError) throw searchError;
  if (!searchResults || searchResults.length === 0) return [];

  // Get full designer profiles for matched IDs
  const designerIds = searchResults.map((r: { designer_id: string }) => r.designer_id);

  const { data: designers, error: designersError } = await supabase
    .from('designer_profiles')
    .select(`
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
      website,
      user_id,
      membership_tier,
      bio,
      city
    `)
    .in('id', designerIds);

  if (designersError) throw designersError;
  if (!designers || designers.length === 0) return [];

  // Load portfolio images for all returned designers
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

  // Create a map of similarity scores for sorting
  const scoreMap = new Map(
    searchResults.map((r: { designer_id: string; similarity_score: number }) => 
      [r.designer_id, r.similarity_score]
    )
  );

  // Sort designers by similarity score (descending)
  const sortedDesigners = designers.sort((a, b) => 
    (scoreMap.get(b.id) || 0) - (scoreMap.get(a.id) || 0)
  );

  // Fetch public profile names via secure RPC
  const userIds = sortedDesigners.map(d => d.user_id);
  const profileMap = await fetchPublicProfiles(userIds);

  // Transform data to match frontend interface
  return sortedDesigners.map(d => ({
    id: d.id,
    slug: d.slug || d.id,
    name: profileMap[d.user_id]?.full_name || 'Unbekannt',
    avatarUrl: profileMap[d.user_id]?.avatar_url || null,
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
    city: d.city || null,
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
