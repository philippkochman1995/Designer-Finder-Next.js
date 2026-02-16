import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface HeroImage {
  imageUrl: string;
  designerName: string;
  designerSlug: string;
}

async function fetchActiveHeroImage(): Promise<HeroImage | null> {
  const { data, error } = await supabase
    .from('hero_images' as any)
    .select('image_url, designer_id')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as any;

  // Fetch designer slug and name
  const { data: designer, error: dErr } = await supabase
    .from('designer_profiles')
    .select('slug, full_name')
    .eq('id', row.designer_id)
    .maybeSingle();

  if (dErr) throw dErr;

  return {
    imageUrl: row.image_url,
    designerName: designer?.full_name || 'Unbekannt',
    designerSlug: designer?.slug || row.designer_id,
  };
}

export function useHeroImage() {
  return useQuery({
    queryKey: ['hero-image'],
    queryFn: fetchActiveHeroImage,
    staleTime: 10 * 60 * 1000,
  });
}
