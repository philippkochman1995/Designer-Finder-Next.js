import { useSearchParams } from '@/integrations/router/compat';
import { useCallback, useMemo } from 'react';

type FilterKey = 'profession' | 'bundesland' | 'budget' | 'industry' | 'awards' | 'students';

export interface FilterState {
  professions: string[];
  bundeslaender: string[];
  budgets: string[];
  industries: string[];
  showAwardWinners: boolean;
  showStudents: boolean;
  page: number;
}

export function useFilterParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL -> State: Parameter auslesen
  const filters: FilterState = useMemo(() => ({
    professions: searchParams.get('profession')?.split(',').filter(Boolean) || [],
    bundeslaender: searchParams.get('bundesland')?.split(',').filter(Boolean) || [],
    budgets: searchParams.get('budget')?.split(',').filter(Boolean) || [],
    industries: searchParams.get('industry')?.split(',').filter(Boolean) || [],
    showAwardWinners: searchParams.get('awards') === 'true',
    showStudents: searchParams.get('students') === 'true',
    page: Math.max(1, parseInt(searchParams.get('page') || '1', 10)),
  }), [searchParams]);

  // State -> URL: Parameter setzen (mit History-Eintrag)
  const setFilter = useCallback((key: FilterKey, value: string[] | boolean) => {
    const newParams = new URLSearchParams(searchParams);
    
    if (Array.isArray(value)) {
      if (value.length > 0) {
        newParams.set(key, value.join(','));
      } else {
        newParams.delete(key);
      }
    } else if (typeof value === 'boolean') {
      if (value) {
        newParams.set(key, 'true');
      } else {
        newParams.delete(key);
      }
    }
    
    // Reset to page 1 when any filter changes
    newParams.delete('page');
    
    setSearchParams(newParams, { replace: false });
  }, [searchParams, setSearchParams]);

  const setPage = useCallback((page: number) => {
    const newParams = new URLSearchParams(searchParams);
    if (page > 1) {
      newParams.set('page', String(page));
    } else {
      newParams.delete('page');
    }
    setSearchParams(newParams, { replace: false });
  }, [searchParams, setSearchParams]);

  // Alle Filter loeschen
  const clearAll = useCallback(() => {
    setSearchParams({}, { replace: false });
  }, [setSearchParams]);

  return { filters, setFilter, setPage, clearAll };
}
