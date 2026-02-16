import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/integrations/supabase/types';

type VerificationType = Database['public']['Enums']['verification_type'];
type VerificationStatus = Database['public']['Enums']['verification_status'];

export interface VerificationRequest {
  id: string;
  designerId: string;
  type: VerificationType;
  documentUrl: string;
  status: VerificationStatus;
  submittedAt: string;
  reviewedAt: string | null;
  adminNotes: string | null;
  approvedAt: string | null;
}

async function fetchVerificationRequests(designerId: string): Promise<VerificationRequest[]> {
  const { data, error } = await supabase
    .from('verification_requests')
    .select('*')
    .eq('designer_id', designerId)
    .order('submitted_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((req) => ({
    id: req.id,
    designerId: req.designer_id,
    type: req.type,
    documentUrl: req.document_url,
    status: req.status,
    submittedAt: req.submitted_at,
    reviewedAt: req.reviewed_at,
    adminNotes: req.admin_notes,
    approvedAt: (req as any).approved_at ?? null,
  }));
}

interface CreateVerificationParams {
  designerId: string;
  type: VerificationType;
  documentUrl: string;
}

async function createVerificationRequest(params: CreateVerificationParams): Promise<VerificationRequest> {
  const { data, error } = await supabase
    .from('verification_requests')
    .upsert({
      designer_id: params.designerId,
      type: params.type,
      document_url: params.documentUrl,
      status: 'pending',
    }, {
      onConflict: 'designer_id,type',
    })
    .select()
    .single();

  if (error) throw error;

  // Notify admin via edge function (fire and forget - don't block on errors)
  try {
    await supabase.functions.invoke('notify-verification-request', {
      body: {
        designerId: params.designerId,
        type: params.type,
        documentPath: params.documentUrl,
      },
    });
  } catch (notifyError) {
    console.error('Failed to notify admin:', notifyError);
    // Don't throw - the verification request was still created successfully
  }

  return {
    id: data.id,
    designerId: data.designer_id,
    type: data.type,
    documentUrl: data.document_url,
    status: data.status,
    submittedAt: data.submitted_at,
    reviewedAt: data.reviewed_at,
    adminNotes: data.admin_notes,
    approvedAt: (data as any).approved_at ?? null,
  };
}

async function deleteVerificationRequest(requestId: string): Promise<void> {
  const { error } = await supabase
    .from('verification_requests')
    .delete()
    .eq('id', requestId);

  if (error) throw error;
}

export function useVerificationRequests() {
  const { designerProfile } = useAuth();
  const queryClient = useQueryClient();
  const designerId = designerProfile?.id;

  const query = useQuery({
    queryKey: ['verification-requests', designerId],
    queryFn: () => (designerId ? fetchVerificationRequests(designerId) : Promise.resolve([])),
    enabled: !!designerId,
    staleTime: 30 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: createVerificationRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verification-requests', designerId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteVerificationRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verification-requests', designerId] });
    },
  });

  const getRequestByType = (type: VerificationType): VerificationRequest | undefined => {
    return query.data?.find((req) => req.type === type);
  };

  return {
    requests: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    getRequestByType,
    createRequest: createMutation.mutateAsync,
    deleteRequest: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
