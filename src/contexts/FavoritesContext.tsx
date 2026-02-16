import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';

interface FavoritesContextType {
  favoriteIds: string[];
  isLoading: boolean;
  isFavorite: (designerId: string) => boolean;
  toggleFavorite: (designerId: string) => Promise<void>;
  clearAll: () => Promise<void>;
  count: number;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'designerfinder_favorites';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load favorites from localStorage or Supabase
  useEffect(() => {
    const loadFavorites = async () => {
      setIsLoading(true);
      
      if (user) {
        // Authenticated: load from Supabase
        const { data, error } = await supabase
          .from('favorites')
          .select('designer_id')
          .eq('user_id', user.id);
        
        if (!error && data) {
          setFavoriteIds(data.map(f => f.designer_id));
        }
      } else {
        // Not authenticated: load from localStorage
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
          try {
            setFavoriteIds(JSON.parse(stored));
          } catch {
            setFavoriteIds([]);
          }
        }
      }
      
      setIsLoading(false);
    };

    loadFavorites();
  }, [user]);

  // Sync localStorage when user logs in
  useEffect(() => {
    const syncLocalToSupabase = async () => {
      if (!user) return;
      
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!stored) return;
      
      try {
        const localFavorites: string[] = JSON.parse(stored);
        if (localFavorites.length === 0) return;
        
        // Add local favorites to Supabase (ignore conflicts)
        const inserts = localFavorites.map(designer_id => ({
          user_id: user.id,
          designer_id,
        }));
        
        await supabase.from('favorites').upsert(inserts, { 
          onConflict: 'user_id,designer_id',
          ignoreDuplicates: true 
        });
        
        // Clear localStorage after sync
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        
        // Reload favorites from Supabase
        const { data } = await supabase
          .from('favorites')
          .select('designer_id')
          .eq('user_id', user.id);
        
        if (data) {
          setFavoriteIds(data.map(f => f.designer_id));
        }
      } catch {
        // Ignore sync errors
      }
    };

    syncLocalToSupabase();
  }, [user]);

  const isFavorite = useCallback((designerId: string) => {
    return favoriteIds.includes(designerId);
  }, [favoriteIds]);

  const toggleFavorite = useCallback(async (designerId: string) => {
    const isCurrentlyFavorite = favoriteIds.includes(designerId);
    
    if (user) {
      // Authenticated: update Supabase
      if (isCurrentlyFavorite) {
        await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('designer_id', designerId);
        
        setFavoriteIds(prev => prev.filter(id => id !== designerId));
      } else {
        await supabase
          .from('favorites')
          .insert({ user_id: user.id, designer_id: designerId });
        
        setFavoriteIds(prev => [...prev, designerId]);
      }
    } else {
      // Not authenticated: update localStorage
      let newFavorites: string[];
      
      if (isCurrentlyFavorite) {
        newFavorites = favoriteIds.filter(id => id !== designerId);
      } else {
        newFavorites = [...favoriteIds, designerId];
      }
      
      setFavoriteIds(newFavorites);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newFavorites));
    }
  }, [user, favoriteIds]);

  const clearAll = useCallback(async () => {
    if (user) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
    setFavoriteIds([]);
  }, [user]);

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        isLoading,
        isFavorite,
        toggleFavorite,
        clearAll,
        count: favoriteIds.length,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
