import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useFavorites } from '@/contexts/FavoritesContext';
import type { DesignerWithPortfolio, PortfolioImage } from './useDesigners';
import type { IndustryType } from '@/lib/constants';
import { fetchPublicProfiles } from '@/lib/fetchDesignerNames';

async function fetchDesignersByIds(ids: string[]): Promise<DesignerWithPortfolio[]> {
  if (ids.length === 0) return [];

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
      show_student,
      show_award_winner,
      website,
      user_id,
      membership_tier
    `)
    .in('id', ids)
    .eq('is_visible', true);

  if (designersError) throw designersError;
  if (!designers || designers.length === 0) return [];

  // Load portfolio images
  const designerIds = designers.map(d => d.id);
  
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

  // Fetch public profile names via secure RPC
  const userIds = designers.map(d => d.user_id);
  const profileMap = await fetchPublicProfiles(userIds);

  // Transform data
  return designers.map(d => ({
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
    isAwardWinner: d.is_award_winner && (d as any).show_award_winner !== false,
    isStudent: d.is_student && (d as any).show_student !== false,
    portfolioImages: imagesByDesigner[d.id] || [],
    website: d.website,
    membershipTier: d.membership_tier,
    city: (d as any).city || null,
  }));
}

export function useFavoriteDesigners() {
  const { favoriteIds, isLoading: favoritesLoading } = useFavorites();

  const query = useQuery({
    queryKey: ['favorite-designers', favoriteIds],
    queryFn: () => fetchDesignersByIds(favoriteIds),
    enabled: !favoritesLoading && favoriteIds.length > 0,
    staleTime: 2 * 60 * 1000,
  });

  return {
    ...query,
    data: query.data || [],
    isLoading: favoritesLoading || query.isLoading,
  };
}
