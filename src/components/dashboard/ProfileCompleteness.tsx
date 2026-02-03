import { Link } from 'react-router-dom';
import { Check, Circle, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useProfileCompleteness } from '@/hooks/useProfileCompleteness';
import { cn } from '@/lib/utils';

export function ProfileCompleteness() {
  const { items, completedCount, totalCount, percentage, isComplete, isLoading } = useProfileCompleteness();

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Don't show if profile is complete
  if (isComplete) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <EyeOff className="h-5 w-5 text-muted-foreground" />
            Profil vervollständigen
          </CardTitle>
          <span className="text-sm font-medium text-muted-foreground">
            {completedCount}/{totalCount}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Progress value={percentage} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {percentage}% abgeschlossen
          </p>
        </div>

        <div className="space-y-1">
          {items.map((item) => (
            <div
              key={item.key}
              className={cn(
                'flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors',
                item.completed
                  ? 'text-muted-foreground'
                  : 'bg-background hover:bg-muted/50'
              )}
            >
              <div className="flex items-center gap-2">
                {item.completed ? (
                  <Check className="h-4 w-4 text-primary" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground" />
                )}
                <span className={cn(item.completed && 'line-through')}>{item.label}</span>
              </div>
              {!item.completed && (
                <Button variant="ghost" size="sm" asChild className="h-7 px-2">
                  <Link to={item.link}>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          ))}
        </div>

        <div className="rounded-md bg-amber-500/10 p-3 text-sm">
          <div className="flex items-start gap-2">
            <EyeOff className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
            <p className="text-amber-800 dark:text-amber-200">
              Dein Profil wird sichtbar, sobald alle Felder ausgefüllt sind.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
