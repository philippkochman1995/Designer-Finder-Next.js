import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CompletenessItem {
  key: string;
  label: string;
  completed: boolean;
  link: string;
}

export interface UseProfileCompletenessReturn {
  items: CompletenessItem[];
  completedCount: number;
  totalCount: number;
  percentage: number;
  isComplete: boolean;
  isLoading: boolean;
}

export function useProfileCompleteness(): UseProfileCompletenessReturn {
  const { user, profile, designerProfile, isLoading: authLoading } = useAuth();

  // Fetch portfolio count and full designer profile data
  const { data, isLoading: queryLoading } = useQuery({
    queryKey: ['profile-completeness', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      // Fetch designer profile with all fields
      const { data: dp } = await supabase
        .from('designer_profiles')
        .select('id, profession, budget_level, city, bundesland, bio, tagline')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!dp?.id) return null;

      // Fetch portfolio count
      const { count } = await supabase
        .from('portfolio_images')
        .select('id', { count: 'exact', head: true })
        .eq('designer_id', dp.id);

      return {
        designerProfile: dp,
        portfolioCount: count ?? 0,
      };
    },
    enabled: !!user?.id,
    staleTime: 30 * 1000, // 30 seconds
  });

  const isLoading = authLoading || queryLoading;

  // Calculate completeness items
  const items: CompletenessItem[] = [
    {
      key: 'portfolio',
      label: 'Portfolio (min. 1 Bild)',
      completed: (data?.portfolioCount ?? 0) >= 1,
      link: '/dashboard/portfolio',
    },
    {
      key: 'avatar',
      label: 'Profilbild',
      completed: !!(profile?.avatar_url && profile.avatar_url !== ''),
      link: '/dashboard/profil',
    },
    {
      key: 'name',
      label: 'Name',
      completed: !!(profile?.full_name && profile.full_name.trim() !== ''),
      link: '/dashboard/profil',
    },
    {
      key: 'profession',
      label: 'Profession',
      completed: !!data?.designerProfile?.profession,
      link: '/dashboard/profil',
    },
    {
      key: 'budget',
      label: 'Budget',
      completed: !!data?.designerProfile?.budget_level,
      link: '/dashboard/profil',
    },
    {
      key: 'address',
      label: 'Adresse (Stadt oder Bundesland)',
      completed: !!(
        (data?.designerProfile?.city && data.designerProfile.city.trim() !== '') ||
        (data?.designerProfile?.bundesland && data.designerProfile.bundesland.trim() !== '')
      ),
      link: '/dashboard/profil',
    },
    {
      key: 'bio',
      label: 'Über Mich',
      completed: !!(data?.designerProfile?.bio && data.designerProfile.bio.trim() !== ''),
      link: '/dashboard/profil',
    },
    {
      key: 'tagline',
      label: 'Tagline',
      completed: !!(data?.designerProfile?.tagline && data.designerProfile.tagline.trim() !== ''),
      link: '/dashboard/profil',
    },
  ];

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const isComplete = completedCount === totalCount;

  return {
    items,
    completedCount,
    totalCount,
    percentage,
    isComplete,
    isLoading,
  };
}
