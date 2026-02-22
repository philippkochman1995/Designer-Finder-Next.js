import { useQuery } from "@tanstack/react-query";

import {
  fetchDesignerProfile,
  getDesignerProfileQueryKey,
  type DesignerProfile,
  type PortfolioImageDetail,
} from "@/data/designerProfile";

export type { DesignerProfile, PortfolioImageDetail };
export { fetchDesignerProfile, getDesignerProfileQueryKey };

export function useDesignerProfile(slugOrId: string | undefined) {
  return useQuery({
    queryKey: getDesignerProfileQueryKey(slugOrId),
    queryFn: () => (slugOrId ? fetchDesignerProfile(slugOrId) : Promise.resolve(null)),
    enabled: !!slugOrId,
    staleTime: 5 * 60 * 1000,
  });
}
