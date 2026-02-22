import type { SupabaseClient } from "@supabase/supabase-js";

import { supabase as browserSupabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export interface PublicProfileInfo {
  full_name: string | null;
  avatar_url: string | null;
}

/**
 * Fetches public profile info (name, avatar) for designer user_ids
 * using a security definer function that doesn't expose email.
 */
export async function fetchPublicProfiles(
  userIds: string[],
  supabase: SupabaseClient<Database> = browserSupabase,
): Promise<Record<string, PublicProfileInfo>> {
  if (userIds.length === 0) return {};

  const { data, error } = await supabase.rpc("get_public_designer_profiles", {
    designer_ids: userIds,
  });

  if (error) throw error;

  const map: Record<string, PublicProfileInfo> = {};
  for (const row of data || []) {
    map[row.designer_id] = {
      full_name: row.full_name,
      avatar_url: row.avatar_url,
    };
  }
  return map;
}
