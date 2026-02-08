import { useState } from 'react';
import { Eye, MousePointerClick, MessageSquare, Heart, Images, Award, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useDesignerStats, calculateTrend } from '@/hooks/useDesignerStats';
import { useAuth } from '@/contexts/AuthContext';

interface StatCardProps {
  title: string;
  value: number;
  previousValue: number;
  icon: React.ReactNode;
  tooltip?: string;
  isLoading?: boolean;
}

function StatCard({ title, value, previousValue, icon, tooltip, isLoading }: StatCardProps) {
  const trend = calculateTrend(value, previousValue);
  
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4">
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-8 w-16" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            {title}
            {tooltip && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 cursor-help text-muted-foreground/60" />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[220px]">
                  <p className="text-xs">{tooltip}</p>
                </TooltipContent>
              </Tooltip>
            )}
          </span>
          <span className="text-muted-foreground">{icon}</span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold">{value.toLocaleString('de-DE')}</span>
          {previousValue > 0 && (
          <span
              className={cn(
                'flex items-center text-xs font-medium',
                trend.isPositive ? 'text-primary' : 'text-destructive'
              )}
            >
              {trend.isPositive ? (
                <TrendingUp className="mr-0.5 h-3 w-3" />
              ) : (
                <TrendingDown className="mr-0.5 h-3 w-3" />
              )}
              {trend.value}%
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function AnalyticsWidget() {
  const [period, setPeriod] = useState<7 | 30 | 90>(7);
  const { designerProfile } = useAuth();
  const { data: stats, isLoading } = useDesignerStats(designerProfile?.id, period);

  const periodLabels = {
    7: '7 Tage',
    30: '30 Tage',
    90: '90 Tage',
  };

  return (
    <TooltipProvider delayDuration={200}>
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold">Statistiken</CardTitle>
        <Tabs 
          value={period.toString()} 
          onValueChange={(v) => setPeriod(Number(v) as 7 | 30 | 90)}
        >
          <TabsList className="h-8">
            <TabsTrigger value="7" className="text-xs px-2">
              {periodLabels[7]}
            </TabsTrigger>
            <TabsTrigger value="30" className="text-xs px-2">
              {periodLabels[30]}
            </TabsTrigger>
            <TabsTrigger value="90" className="text-xs px-2">
              {periodLabels[90]}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Profilansichten"
            value={stats?.views || 0}
            previousValue={stats?.prevViews || 0}
            icon={<Eye className="h-4 w-4" />}
            tooltip="Wie oft dein Profil für Kunden in den Suchergebnissen sichtbar war."
            isLoading={isLoading}
          />
          <StatCard
            title="Seite-1-Platzierungen"
            value={stats?.pageOnes || 0}
            previousValue={stats?.prevPageOnes || 0}
            icon={<Award className="h-4 w-4" />}
            tooltip="Wie oft dein Profil auf der ersten Seite der Suchergebnisse angezeigt wurde. Die Reihenfolge wird zufällig gemischt."
            isLoading={isLoading}
          />
          <StatCard
            title="Slideshow-Interaktionen"
            value={stats?.slideshows || 0}
            previousValue={stats?.prevSlideshows || 0}
            icon={<Images className="h-4 w-4" />}
            isLoading={isLoading}
          />
          <StatCard
            title="Profilklicks"
            value={stats?.clicks || 0}
            previousValue={stats?.prevClicks || 0}
            icon={<MousePointerClick className="h-4 w-4" />}
            isLoading={isLoading}
          />
          <StatCard
            title="Kontaktanfragen"
            value={stats?.contacts || 0}
            previousValue={stats?.prevContacts || 0}
            icon={<MessageSquare className="h-4 w-4" />}
            isLoading={isLoading}
          />
          <StatCard
            title="Merklisten-Einträge"
            value={stats?.favorites || 0}
            previousValue={stats?.prevFavorites || 0}
            icon={<Heart className="h-4 w-4" />}
            isLoading={isLoading}
          />
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Vergleich zur Vorperiode ({periodLabels[period]})
        </p>
      </CardContent>
    </Card>
    </TooltipProvider>
  );
}
