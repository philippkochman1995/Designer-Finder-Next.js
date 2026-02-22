import { useQuery } from "@tanstack/react-query";

import { fetchSearchDesigners, getSearchDesignersQueryKey } from "@/data/searchDesigners";

export { fetchSearchDesigners, getSearchDesignersQueryKey };

export function useSearchDesigners(query: string) {
  return useQuery({
    queryKey: getSearchDesignersQueryKey(query),
    queryFn: () => fetchSearchDesigners(query),
    enabled: query.trim().length >= 2,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
}
