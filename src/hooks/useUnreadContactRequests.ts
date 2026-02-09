import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function useUnreadContactRequests() {
  const { designerProfile } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetch_ = useCallback(async () => {
    if (!designerProfile?.id) {
      setUnreadCount(0);
      return;
    }
    const { count } = await supabase
      .from('contact_requests')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false)
      .eq('designer_id', designerProfile.id);
    setUnreadCount(count ?? 0);
  }, [designerProfile?.id]);

  useEffect(() => {
    fetch_();
  }, [fetch_]);

  return { unreadCount, refresh: fetch_ };
}
