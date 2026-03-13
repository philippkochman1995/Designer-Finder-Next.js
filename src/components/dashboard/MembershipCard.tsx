import { Link } from '@/integrations/router/compat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Crown, ArrowRight, Calendar } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { getTierConfig, MembershipTier } from '@/lib/membership';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const tierColors: Record<MembershipTier, string> = {
  free: 'bg-muted text-muted-foreground',
  plus: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  studio: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  agency: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
};

export function MembershipCard() {
  const { tier, subscriptionEnd, isLoading, subscribed } = useSubscription();
  const config = getTierConfig(tier);

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Crown className="h-5 w-5" />
            Mitgliedschaft
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-6 w-20 rounded bg-muted" />
            <div className="h-4 w-32 rounded bg-muted" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Crown className="h-5 w-5" />
          Mitgliedschaft
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Badge className={tierColors[tier]}>{config.displayName}</Badge>
          {config.price > 0 && (
            <span className="text-sm text-muted-foreground">
              {config.price} €/Monat
            </span>
          )}
        </div>

        {subscribed && subscriptionEnd && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            Nächste Rechnung: {format(new Date(subscriptionEnd), 'dd. MMMM yyyy', { locale: de })}
          </div>
        )}

        <Button asChild className="w-full" variant={tier === 'free' ? 'default' : 'outline'}>
          <Link to="/dashboard/mitgliedschaft">
            {tier === 'free' ? (
              <>
                Jetzt upgraden
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            ) : (
              'Mitgliedschaft verwalten'
            )}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
