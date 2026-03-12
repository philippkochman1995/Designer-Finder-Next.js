import { useEffect, useState, type ReactNode } from "react";
import type { DehydratedState, QueryClient } from "@tanstack/react-query";
import { HydrationBoundary, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { FavoritesProvider } from "@/contexts/FavoritesContext";

interface AppProvidersProps {
  children: ReactNode;
  queryClient: QueryClient;
  dehydratedState?: DehydratedState;
  helmetContext?: object;
}

export function AppProviders({
  children,
  queryClient,
  dehydratedState,
  helmetContext,
}: AppProvidersProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <HelmetProvider context={helmetContext}>
      <QueryClientProvider client={queryClient}>
        <HydrationBoundary state={dehydratedState}>
          <TooltipProvider>
            <AuthProvider>
              <FavoritesProvider>
                <div suppressHydrationWarning>
                  {mounted && (
                    <>
                      <Toaster />
                      <Sonner />
                    </>
                  )}
                </div>
                {children}
              </FavoritesProvider>
            </AuthProvider>
          </TooltipProvider>
        </HydrationBoundary>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
