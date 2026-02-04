import { Outlet } from 'react-router-dom';
import { DashboardSidebar } from './DashboardSidebar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { ProfileCompleteness } from './ProfileCompleteness';
import { AnalyticsWidget } from './AnalyticsWidget';

export function DashboardLayout() {
  const { profile, isDesigner } = useAuth();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <DashboardSidebar />
        <main className="flex-1">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
            <SidebarTrigger />
            <div className="flex-1" />
            <span className="text-sm text-muted-foreground">
              {profile?.full_name || profile?.email}
            </span>
          </header>
          <div className="p-4 sm:p-6 space-y-6">
            {isDesigner && (
              <>
                <ProfileCompleteness />
                <AnalyticsWidget />
              </>
            )}
            <Outlet />
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
