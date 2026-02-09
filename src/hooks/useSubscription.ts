import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { MembershipTier, getTierFromProductId } from '@/lib/membership';
import { useToast } from '@/hooks/use-toast';

interface SubscriptionData {
  subscribed: boolean;
  tier: MembershipTier;
  subscription_end: string | null;
  price_id: string | null;
}

export function useSubscription() {
  const { user, session } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['subscription', user?.id],
    queryFn: async (): Promise<SubscriptionData> => {
      if (!session?.access_token) {
        return { subscribed: false, tier: 'free', subscription_end: null, price_id: null };
      }

      const { data, error } = await supabase.functions.invoke('check-subscription', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        console.error('Error checking subscription:', error);
        return { subscribed: false, tier: 'free', subscription_end: null, price_id: null };
      }

      return {
        subscribed: data.subscribed,
        tier: (data.tier as MembershipTier) || 'free',
        subscription_end: data.subscription_end,
        price_id: data.price_id,
      };
    },
    enabled: !!user && !!session,
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  // Aggressively refetch when window regains focus (user returns from Stripe checkout)
  useEffect(() => {
    const handleFocus = () => {
      queryClient.invalidateQueries({ queryKey: ['subscription', user?.id] });
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [queryClient, user?.id]);

  const createCheckout = useMutation({
    mutationFn: async (priceId: string) => {
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      
      return data.url as string;
    },
    onSuccess: (url) => {
      // Open Stripe Checkout in new tab
      window.open(url, '_blank');
    },
    onError: (error: Error) => {
      toast({
        title: 'Fehler',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const openCustomerPortal = useMutation({
    mutationFn: async () => {
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const { data, error } = await supabase.functions.invoke('customer-portal', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      
      return data.url as string;
    },
    onSuccess: (url) => {
      window.open(url, '_blank');
    },
    onError: (error: Error) => {
      toast({
        title: 'Fehler',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    subscribed: data?.subscribed ?? false,
    tier: data?.tier ?? 'free',
    subscriptionEnd: data?.subscription_end,
    priceId: data?.price_id,
    isLoading,
    refetch,
    createCheckout,
    openCustomerPortal,
  };
}
