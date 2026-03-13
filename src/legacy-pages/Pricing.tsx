"use client";
import { Check, X, Info } from 'lucide-react';
import { Link } from '@/integrations/router/compat';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TIER_CONFIG, VISIBLE_TIERS, TIER_DESCRIPTIONS, MembershipTier } from '@/lib/membership';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SEO } from '@/components/SEO';
import { cn } from '@/lib/utils';

const FEATURE_LABELS = [
  { key: 'professions', label: 'Professionen', isNumber: true },
  { key: 'portfolioImages', label: 'Portfolio-Fotos', isNumber: true },
  { key: 'preferredRanking', label: 'Bevorzugtes Ranking', tooltip: 'Plus-, Studio- und Agency-Profile werden in den Suchergebnissen immer vor Free-Profilen angezeigt. Die Reihenfolge wird zufällig gemischt.' },
  { key: 'showAwards', label: 'Awards anzeigen' },
];

function getLocationLabel(count: number): string {
  if (count === 1) return '1 Standort';
  if (count === 2) return '2 Standorte';
  return `${count} Standorte`;
}

function getCTALabel(tier: MembershipTier): string {
  const config = TIER_CONFIG[tier];
  if (tier === 'free') return 'Kostenlos starten';
  return `Mit ${config.displayName} starten`;
}

const HIGHLIGHTED_TIER: MembershipTier = 'plus';

export default function Pricing() {
  return (
    <>
      <SEO
        title="Preise & Pakete | DesignerFinder"
        description="Finde den passenden Plan für dein Designer:innen-Profil. Von kostenlos bis Agency – wähle das Paket, das zu dir passt."
      />
      <Header />
      <main className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl text-center mb-12">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Preise & Pakete
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Wähle den passenden Plan für dein Designer:innen-Profil
          </p>
        </div>

        <TooltipProvider delayDuration={200}>
          <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto">
            {VISIBLE_TIERS.map((tierKey) => {
              const config = TIER_CONFIG[tierKey];
              const isHighlighted = tierKey === HIGHLIGHTED_TIER;
              const locationCount = config.features.multipleLocations;

              return (
                <Card
                  key={tierKey}
                  className={cn(
                    'relative flex flex-col',
                    isHighlighted && 'border-primary ring-2 ring-primary'
                  )}
                >
                  {isHighlighted && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                      Bevorzugtes Ranking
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
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-primary" />
                        <span>{getLocationLabel(locationCount)}</span>
                      </li>

                      {FEATURE_LABELS.map(({ key, label, isNumber, tooltip }) => {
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
                              {tooltip && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-xs text-sm">
                                    {tooltip}
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </CardContent>

                  <CardFooter>
                    <Button
                      asChild
                      className="w-full"
                      variant={isHighlighted ? 'default' : 'outline'}
                    >
                      <Link to="/registrieren">{getCTALabel(tierKey)}</Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </TooltipProvider>

        <div className="mx-auto mt-12 max-w-xl rounded-lg border bg-muted/50 p-6 text-center">
          <h3 className="mb-2 font-medium">Hast du Fragen?</h3>
          <p className="text-sm text-muted-foreground">
            Kontaktiere uns unter{' '}
            <a href="mailto:support@designer-finder.com" className="text-primary hover:underline">
              support@designer-finder.com
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
