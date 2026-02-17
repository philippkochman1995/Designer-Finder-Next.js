import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { DesignerWithPortfolio, PortfolioImage } from './useDesigners';
import type { IndustryType } from '@/lib/constants';
import { fetchPublicProfiles } from '@/lib/fetchDesignerNames';

function generateShareCode(): string {
  return crypto.randomUUID().slice(0, 8);
}

export function useCreateShareLink() {
  const [isCreating, setIsCreating] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createShareLink = async (designerIds: string[]) => {
    if (designerIds.length === 0) {
      setError('Keine Designer:innen in der Merkliste');
      return null;
    }

    setIsCreating(true);
    setError(null);

    try {
      const shareCode = generateShareCode();
      
      const { error: insertError } = await supabase
        .from('shared_lists')
        .insert({
          share_code: shareCode,
          designer_ids: designerIds,
        });

      if (insertError) throw insertError;

      const url = `${window.location.origin}/merkliste/s/${shareCode}`;
      setShareUrl(url);
      return url;
    } catch (err) {
      setError('Fehler beim Erstellen des Links');
      console.error('Error creating share link:', err);
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  const reset = () => {
    setShareUrl(null);
    setError(null);
  };

  return { createShareLink, isCreating, shareUrl, error, reset };
}

async function fetchSharedList(shareCode: string): Promise<DesignerWithPortfolio[]> {
  // First get the designer IDs from the shared list
  const { data: sharedList, error: listError } = await supabase
    .from('shared_lists')
    .select('designer_ids')
    .eq('share_code', shareCode)
    .maybeSingle();

  if (listError) throw listError;
  if (!sharedList) throw new Error('Liste nicht gefunden');

  const designerIds = sharedList.designer_ids as string[];
  if (designerIds.length === 0) return [];

  // Fetch designers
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
    .in('id', designerIds)
    .eq('is_visible', true);

  if (designersError) throw designersError;
  if (!designers || designers.length === 0) return [];

  // Load portfolio images
  const { data: portfolioImages, error: imagesError } = await supabase
    .from('portfolio_images')
    .select('designer_id, image_url, industry')
    .in('designer_id', designers.map(d => d.id))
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

export function useSharedList(shareCode: string) {
  return useQuery({
    queryKey: ['shared-list', shareCode],
    queryFn: () => fetchSharedList(shareCode),
    enabled: !!shareCode,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
