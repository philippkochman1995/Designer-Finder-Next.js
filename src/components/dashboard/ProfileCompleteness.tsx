import { Check, Circle, EyeOff } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useProfileCompleteness } from '@/hooks/useProfileCompleteness';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

export function ProfileCompleteness() {
  const { items, completedCount, totalCount, percentage, isComplete, isLoading } = useProfileCompleteness();
  const { designerProfile } = useAuth();
  const isApproved = designerProfile?.approval_status === 'approved';

  if (isLoading) {
    return (
      <div className="rounded-lg border bg-muted/30 p-4">
        <Skeleton className="h-4 w-48 mb-2" />
        <Skeleton className="h-2 w-full" />
      </div>
    );
  }

  // Don't show if profile is complete
  if (isComplete) {
    return null;
  }

  const missingItems = items.filter((item) => !item.completed);

  return (
    <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <EyeOff className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">
            {isApproved
              ? `Vervollständige alle Felder, um dein Profil wieder sichtbar zu machen – ${completedCount}/${totalCount}`
              : `Vervollständige alle Felder, um dein Profil zur Prüfung einzureichen – ${completedCount}/${totalCount}`}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">{percentage}%</span>
      </div>
      
      <Progress value={percentage} className="h-1.5" />

      <p className="text-xs text-muted-foreground">
        Es fehlt noch:{' '}
        {missingItems.map((item, index) => (
          <span key={item.key}>
            {item.label}
            {index < missingItems.length - 1 && ', '}
          </span>
        ))}
      </p>
    </div>
  );
}
