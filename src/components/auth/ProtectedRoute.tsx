import { Navigate, useLocation } from '@/integrations/router/compat';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireDesigner?: boolean;
}

export function ProtectedRoute({ children, requireDesigner = false }: ProtectedRouteProps) {
  const { user, isLoading, isDesigner, designerProfile } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireDesigner && !isDesigner) {
    return <Navigate to="/" replace />;
  }

  if (requireDesigner && !designerProfile) {
    // User is designer but hasn't set up profile yet - this is okay
    // They can set it up in the dashboard
  }

  return <>{children}</>;
}
