import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { supabaseServer } from "@/integrations/supabase/server";

type PublicProfile = {
  id: string;
  slug: string | null;
  updated_at: string | null;
};

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/designer`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/suche`, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/preise`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/so-funktionierts`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/warum-designerfinder`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/impressum`, changeFrequency: "monthly", priority: 0.2 },
    { url: `${SITE_URL}/agb`, changeFrequency: "monthly", priority: 0.2 },
    { url: `${SITE_URL}/datenschutz`, changeFrequency: "monthly", priority: 0.2 },
  ];

  const sb = supabaseServer as any;
  const { data, error } = await sb.from("designer_profiles").select("id,slug,updated_at").eq("is_visible", true);
  if (error || !Array.isArray(data)) {
    return staticRoutes;
  }

  const profileRoutes: MetadataRoute.Sitemap = (data as PublicProfile[])
    .filter((profile) => profile && (profile.slug || profile.id))
    .map((profile) => ({
      url: `${SITE_URL}/profil/${profile.slug || profile.id}`,
      lastModified: profile.updated_at || undefined,
      changeFrequency: "daily",
      priority: 0.8,
    }));

  return [...staticRoutes, ...profileRoutes];
}
