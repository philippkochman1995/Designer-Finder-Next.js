import { Check, X, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TIER_CONFIG, MembershipTier, VISIBLE_TIERS, TIER_DESCRIPTIONS } from '@/lib/membership';
import { useSubscription } from '@/hooks/useSubscription';
import { cn } from '@/lib/utils';

interface FeatureLabel {
  key: string;
  label: string;
  isNumber?: boolean;
}

const FEATURE_LABELS: FeatureLabel[] = [
  { key: 'professions', label: 'Professionen', isNumber: true },
  { key: 'portfolioImages', label: 'Portfolio-Fotos', isNumber: true },
  { key: 'preferredRanking', label: 'Bevorzugtes Ranking' },
  { key: 'showAwards', label: 'Awards anzeigen' },
];

function getLocationLabel(count: number): string {
  if (count === 1) return '1 Standort';
  if (count === 2) return '2 Standorte (z.B. Wien und Graz)';
  return `${count} Standorte`;
}

interface PricingTableProps {
  currentTier?: MembershipTier;
}

export function PricingTable({ currentTier = 'free' }: PricingTableProps) {
  const { createCheckout, openCustomerPortal, subscribed } = useSubscription();

  const handleUpgrade = async (tier: MembershipTier) => {
    const config = TIER_CONFIG[tier];
    if (config.priceId) {
      await createCheckout.mutateAsync(config.priceId);
    }
  };

  const handleManage = async () => {
    await openCustomerPortal.mutateAsync();
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 max-w-3xl">
      {VISIBLE_TIERS.map((tierKey) => {
        const config = TIER_CONFIG[tierKey];
        const isCurrentTier = tierKey === currentTier;
        const isUpgrade = VISIBLE_TIERS.indexOf(tierKey) > VISIBLE_TIERS.indexOf(currentTier);
        const isDowngrade = VISIBLE_TIERS.indexOf(tierKey) < VISIBLE_TIERS.indexOf(currentTier);
        const isFree = tierKey === 'free';
        const locationCount = config.features.multipleLocations;
        const hasMultipleLocations = locationCount > 1;

        return (
          <Card
            key={tierKey}
            className={cn(
              'relative flex flex-col',
              isCurrentTier && 'border-primary ring-2 ring-primary'
            )}
          >
            {isCurrentTier && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                Dein Plan
              </Badge>
            )}

            <CardHeader>
              <CardTitle className="text-xl">{config.displayName}</CardTitle>
              <CardDescription className="space-y-1">
                {config.price === 0 ? (
                  <span className="text-2xl font-bold block">Kostenlos</span>
                ) : (
                  <span className="block">
                    <span className="text-2xl font-bold">{config.price} €</span>
                    <span className="text-muted-foreground">/Monat</span>
                  </span>
                )}
                {TIER_DESCRIPTIONS[tierKey] && (
                  <span className="text-sm text-muted-foreground block">{TIER_DESCRIPTIONS[tierKey]}</span>
                )}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex-1">
              <ul className="space-y-3">
                {/* Standorte – immer zuerst, immer mit Häkchen */}
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                  <span>{getLocationLabel(locationCount)}</span>
                </li>

                {FEATURE_LABELS.map(({ key, label, isNumber }) => {
                  const value = config.features[key as keyof typeof config.features];
                  const hasFeature = isNumber ? (value as number) > 0 : value;

                  return (
                    <li key={key} className="flex items-center gap-2">
                      {hasFeature ? (
                        <Check className="h-4 w-4 shrink-0 text-primary" />
                      ) : (
                        <X className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className={cn('flex items-center gap-1', !hasFeature && 'text-muted-foreground')}>
                        {isNumber ? `${value} ${label}` : label}
                        {key === 'preferredRanking' && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs text-sm">
                                Plus-, Studio- und Agency-Profile werden in den Suchergebnissen immer vor Free-Profilen angezeigt. Innerhalb jeder Gruppe wird die Reihenfolge zufällig gemischt – es gibt kein festes Ranking.
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>

            <CardFooter>
              {isCurrentTier ? (
                subscribed && !isFree ? (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleManage}
                    disabled={openCustomerPortal.isPending}
                  >
                    Plan verwalten
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full" disabled>
                    Aktueller Plan
                  </Button>
                )
              ) : isUpgrade ? (
                <Button
                  className="w-full"
                  onClick={() => handleUpgrade(tierKey)}
                  disabled={createCheckout.isPending}
                >
                  {createCheckout.isPending ? 'Wird geladen...' : 'Upgrade'}
                </Button>
              ) : isDowngrade && subscribed ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleManage}
                  disabled={openCustomerPortal.isPending}
                >
                  Downgrade
                </Button>
              ) : (
                <Button variant="ghost" className="w-full" disabled>
                  —
                </Button>
              )}
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
