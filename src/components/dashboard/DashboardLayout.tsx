import { Outlet } from '@/integrations/router/compat';
import type { ReactNode } from 'react';
import { DashboardSidebar } from './DashboardSidebar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useProfileCompleteness } from '@/hooks/useProfileCompleteness';
import { useSubscription } from '@/hooks/useSubscription';
import { getTierConfig } from '@/lib/membership';
import { Badge } from '@/components/ui/badge';
import { Crown, Eye, EyeOff, Clock, XCircle } from 'lucide-react';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function DashboardLayout({ children }: { children?: ReactNode }) {
  const { profile, designerProfile } = useAuth();
  const { isComplete, isLoading } = useProfileCompleteness();
  const { tier, isLoading: subLoading, cancelAtPeriodEnd, subscriptionEnd } = useSubscription();
  const tierConfig = getTierConfig(tier);

  const cancelLabel = cancelAtPeriodEnd && subscriptionEnd
    ? `${tierConfig.displayName} bis ${formatDate(subscriptionEnd)}`
    : tierConfig.displayName;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <DashboardSidebar />
        <main className="flex-1">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
            <SidebarTrigger />
            <div className="flex-1" />
            <div className="flex items-center gap-3">
              {!subLoading && (
                <Badge
                  variant="outline"
                  className={`gap-1 ${
                    cancelAtPeriodEnd
                      ? 'border-amber-500 text-amber-600'
                      : tier !== 'free'
                        ? 'border-primary text-primary'
                        : 'border-muted-foreground text-muted-foreground'
                  }`}
                >
                  {tier !== 'free' && !cancelAtPeriodEnd && <Crown className="h-3 w-3" />}
                  {cancelLabel}
                </Badge>
              )}
              {!isLoading && (() => {
                const approvalStatus = designerProfile?.approval_status;
                if (approvalStatus === 'pending') {
                  return (
                    <Badge variant="outline" className="gap-1 border-blue-500 text-blue-600">
                      <Clock className="h-3 w-3" />
                      In Prüfung
                    </Badge>
                  );
                }
                if (approvalStatus === 'rejected') {
                  return (
                    <Badge variant="outline" className="gap-1 border-destructive text-destructive">
                      <XCircle className="h-3 w-3" />
                      Abgelehnt
                    </Badge>
                  );
                }
                if (isComplete) {
                  return (
                    <Badge variant="outline" className="gap-1 border-green-500 text-green-600">
                      <Eye className="h-3 w-3" />
                      Sichtbar
                    </Badge>
                  );
                }
                return (
                  <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
                    <EyeOff className="h-3 w-3" />
                    Nicht sichtbar
                  </Badge>
                );
              })()}
              <span className="text-sm text-muted-foreground">
                {profile?.full_name || profile?.email}
              </span>
            </div>
          </header>
          <div className="p-4 sm:p-6 space-y-6">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
