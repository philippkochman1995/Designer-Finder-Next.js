import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { fetchSharedList, getSharedListQueryKey } from "@/data/sharedList";

function generateShareCode(): string {
  return crypto.randomUUID().slice(0, 8);
}

export function useCreateShareLink() {
  const [isCreating, setIsCreating] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createShareLink = async (designerIds: string[]) => {
    if (designerIds.length === 0) {
      setError("Keine Designer:innen in der Merkliste");
      return null;
    }

    setIsCreating(true);
    setError(null);

    try {
      const shareCode = generateShareCode();

      const { error: insertError } = await supabase.from("shared_lists").insert({
        share_code: shareCode,
        designer_ids: designerIds,
      });

      if (insertError) throw insertError;

      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const url = `${origin}/merkliste/s/${shareCode}`;
      setShareUrl(url);
      return url;
    } catch (err) {
      setError("Fehler beim Erstellen des Links");
      console.error("Error creating share link:", err);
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

export { fetchSharedList, getSharedListQueryKey };

export function useSharedList(shareCode: string) {
  return useQuery({
    queryKey: getSharedListQueryKey(shareCode),
    queryFn: () => fetchSharedList(shareCode),
    enabled: !!shareCode,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
