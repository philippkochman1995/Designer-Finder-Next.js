import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface DesignerStats {
  views: number;
  pageOnes: number;
  slideshows: number;
  clicks: number;
  contacts: number;
  favorites: number;
  prevViews: number;
  prevPageOnes: number;
  prevSlideshows: number;
  prevClicks: number;
  prevContacts: number;
  prevFavorites: number;
}

export function useDesignerStats(designerId: string | undefined, days: number = 7) {
  return useQuery({
    queryKey: ['designer-stats', designerId, days],
    queryFn: async (): Promise<DesignerStats> => {
      if (!designerId) {
        throw new Error('No designer ID provided');
      }

      const { data, error } = await supabase.rpc('get_designer_stats', {
        p_designer_id: designerId,
        p_days: days,
      });

      if (error) throw error;

      const row = data?.[0];
      if (!row) {
        return {
          views: 0,
          pageOnes: 0,
          slideshows: 0,
          clicks: 0,
          contacts: 0,
          favorites: 0,
          prevViews: 0,
          prevPageOnes: 0,
          prevSlideshows: 0,
          prevClicks: 0,
          prevContacts: 0,
          prevFavorites: 0,
        };
      }

      return {
        views: Number(row.views) || 0,
        pageOnes: Number(row.page_ones) || 0,
        slideshows: Number(row.slideshows) || 0,
        clicks: Number(row.clicks) || 0,
        contacts: Number(row.contacts) || 0,
        favorites: Number(row.favorites) || 0,
        prevViews: Number(row.prev_views) || 0,
        prevPageOnes: Number(row.prev_page_ones) || 0,
        prevSlideshows: Number(row.prev_slideshows) || 0,
        prevClicks: Number(row.prev_clicks) || 0,
        prevContacts: Number(row.prev_contacts) || 0,
        prevFavorites: Number(row.prev_favorites) || 0,
      };
    },
    enabled: !!designerId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Helper to calculate percentage change
export function calculateTrend(current: number, previous: number): { value: number; isPositive: boolean } {
  if (previous === 0) {
    return { value: current > 0 ? 100 : 0, isPositive: current >= 0 };
  }
  const change = ((current - previous) / previous) * 100;
  return { value: Math.abs(Math.round(change)), isPositive: change >= 0 };
}
