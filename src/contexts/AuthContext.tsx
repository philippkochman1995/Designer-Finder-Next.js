import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

interface DesignerProfile {
  id: string;
  profession: Database['public']['Enums']['profession_type'];
  tagline: string | null;
  bio: string | null;
  is_visible: boolean;
  membership_tier: Database['public']['Enums']['membership_tier_type'];
  approval_status: string;
  admin_notes: string | null;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: {
    id: string;
    email: string;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
  roles: AppRole[];
  designerProfile: DesignerProfile | null;
  isLoading: boolean;
  isDesigner: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AuthContextType['profile']>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [designerProfile, setDesignerProfile] = useState<DesignerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = async (userId: string, isNewUser: boolean = false) => {
    try {
      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, email, full_name, avatar_url')
        .eq('id', userId)
        .maybeSingle();

      if (profileData) {
        setProfile(profileData);
      }

      // Fetch roles
      const { data: rolesData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      const userRoles = rolesData?.map((r) => r.role) || [];
      
      // If user has no designer role, register them as designer (for OAuth users)
      if (userRoles.length > 0 && !userRoles.includes('designer')) {
        console.log('User missing designer role, registering...');
        const { error: registerError } = await supabase.rpc('register_as_designer');
        if (!registerError) {
          userRoles.push('designer');
        } else {
          console.error('Failed to register as designer:', registerError);
        }
      }
      
      setRoles(userRoles);

      // Fetch designer profile if exists
      const { data: designerData } = await supabase
        .from('designer_profiles')
        .select('id, profession, tagline, bio, is_visible, membership_tier, approval_status, admin_notes')
        .eq('user_id', userId)
        .maybeSingle();

      setDesignerProfile(designerData);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const refreshProfile = async () => {
    if (user?.id) {
      await fetchUserData(user.id);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    setRoles([]);
    setDesignerProfile(null);
  };

  useEffect(() => {
    let isMounted = true;
    let initialLoadDone = false;

    // Set up auth state listener BEFORE getting session
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (!isMounted) return;

        const currentUser = currentSession?.user ?? null;

        // Ignore unconfirmed email users (OAuth users always have email_confirmed_at)
        if (currentUser && !currentUser.email_confirmed_at) {
          setSession(null);
          setUser(null);
          setProfile(null);
          setRoles([]);
          setDesignerProfile(null);
          if (initialLoadDone && isMounted) {
            setIsLoading(false);
          }
          return;
        }

        setSession(currentSession);
        setUser(currentUser);

        if (currentUser) {
          setTimeout(() => {
            if (!isMounted) return;
            fetchUserData(currentUser.id).then(() => {
              if (initialLoadDone && isMounted) {
                setIsLoading(false);
              }
            });
          }, 0);
        } else {
          setProfile(null);
          setRoles([]);
          setDesignerProfile(null);
          if (initialLoadDone && isMounted) {
            setIsLoading(false);
          }
        }
      }
    );

    // INITIAL load – controls isLoading
    const initializeAuth = async () => {
      try {
        const { data: { session: initialSession } } = await supabase.auth.getSession();
        if (!isMounted) return;

        const initialUser = initialSession?.user ?? null;

        // Ignore unconfirmed email users
        if (initialUser && !initialUser.email_confirmed_at) {
          setSession(null);
          setUser(null);
          return;
        }

        setSession(initialSession);
        setUser(initialUser);

        if (initialUser) {
          await fetchUserData(initialUser.id);
        }
      } finally {
        if (isMounted) {
          initialLoadDone = true;
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const isDesigner = roles.includes('designer');

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        roles,
        designerProfile,
        isLoading,
        isDesigner,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
