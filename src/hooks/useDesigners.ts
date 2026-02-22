import { useQuery } from "@tanstack/react-query";

import {
  fetchDesigners,
  getDesignersQueryKey,
  type DesignerWithPortfolio,
  type PortfolioImage,
  type UseDesignersFilters,
} from "@/data/designers";

export type { DesignerWithPortfolio, PortfolioImage, UseDesignersFilters };
export { fetchDesigners, getDesignersQueryKey };

export function useDesigners(filters: UseDesignersFilters = {}) {
  return useQuery({
    queryKey: getDesignersQueryKey(filters),
    queryFn: () => fetchDesigners(filters),
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
}
