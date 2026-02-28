import { useState } from 'react';
import { Eye, EyeOff, Clock, Send, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useProfileCompleteness } from '@/hooks/useProfileCompleteness';

interface ApprovalStatusCardProps {
  approvalStatus: string;
  adminNotes: string | null;
  isVisible: boolean;
  designerId: string;
  onStatusChange: () => Promise<void>;
}

export function ApprovalStatusCard({
  approvalStatus,
  adminNotes,
  isVisible,
  designerId,
  onStatusChange,
}: ApprovalStatusCardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { isComplete } = useProfileCompleteness();

  const handleSubmitForReview = async () => {
    setIsSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const res = await supabase.functions.invoke('notify-new-profile', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (res.error) throw res.error;

      toast({
        title: 'Profil eingereicht',
        description: 'Dein Profil wird geprüft – dies dauert in der Regel 1-2 Werktage.',
      });

      await onStatusChange();
    } catch (error) {
      console.error('Error submitting profile:', error);
      toast({
        title: 'Fehler',
        description: 'Profil konnte nicht eingereicht werden. Bitte versuche es erneut.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (approvalStatus === 'approved' && isVisible) {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
        <Eye className="h-5 w-5 text-primary" />
        <div>
          <p className="font-medium text-primary">Profil ist freigegeben und sichtbar</p>
          <p className="text-sm text-muted-foreground">
            Kunden können dein Profil finden und kontaktieren.
          </p>
        </div>
      </div>
    );
  }

  if (approvalStatus === 'approved' && !isVisible) {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
        <EyeOff className="h-5 w-5 text-muted-foreground" />
        <div>
          <p className="font-medium">Profil ist freigegeben, aber nicht sichtbar</p>
          <p className="text-sm text-muted-foreground">
            Kunden können dein Profil aktuell nicht sehen und dich nicht kontaktieren. Vervollständige alle Pflichtfelder, um wieder sichtbar zu werden.
          </p>
        </div>
      </div>
    );
  }

  if (approvalStatus === 'pending') {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 p-4">
        <Clock className="h-5 w-5 text-blue-600" />
        <div>
          <p className="font-medium text-blue-600">Profil wird geprüft</p>
          <p className="text-sm text-muted-foreground">
            Dein Profil wird geprüft – dies dauert in der Regel 1-2 Werktage.
          </p>
        </div>
      </div>
    );
  }

  if (approvalStatus === 'rejected') {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4">
          <XCircle className="h-5 w-5 text-destructive" />
          <div>
            <p className="font-medium text-destructive">Profil wurde nicht freigegeben</p>
            {adminNotes && (
              <p className="text-sm text-muted-foreground mt-1">{adminNotes}</p>
            )}
            <p className="text-sm text-muted-foreground mt-1">
              Du kannst dein Profil überarbeiten und erneut einreichen.
            </p>
          </div>
        </div>
        <Button
          onClick={handleSubmitForReview}
          disabled={isSubmitting || !isComplete}
          variant="outline"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Send className="mr-2 h-4 w-4" />
          Erneut einreichen
        </Button>
      </div>
    );
  }

  // Draft state
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
        <EyeOff className="h-5 w-5 text-muted-foreground" />
        <div>
          <p className="font-medium">Profil ist noch nicht eingereicht</p>
          <p className="text-sm text-muted-foreground">
            {isComplete
              ? 'Alle Pflichtfelder sind ausgefüllt. Du kannst dein Profil jetzt zur Prüfung einreichen.'
              : 'Vervollständige alle Pflichtfelder oben, um dein Profil zur Prüfung einzureichen.'}
          </p>
        </div>
      </div>
      <Button
        onClick={handleSubmitForReview}
        disabled={isSubmitting || !isComplete}
      >
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        <Send className="mr-2 h-4 w-4" />
        Zur Prüfung einreichen
      </Button>
    </div>
  );
}
