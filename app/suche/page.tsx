import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import SearchPage from "@/legacy-pages/Search";
import { searchDesigners } from "@/hooks/useSearchDesigners";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Designer:innen suchen",
  description: "Suche nach Designer:innen in Österreich. Finde Grafikdesigner:innen, Webdesigner:innen, Fotograf:innen und mehr.",
  path: "/suche",
});

type SearchParams = Record<string, string | string[] | undefined>;

function getSearchQuery(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] || "";
  return value || "";
}

export default async function SearchRoute({ searchParams }: { searchParams: SearchParams }) {
  const query = getSearchQuery(searchParams.q).trim();
  const queryClient = new QueryClient();

  if (query.length >= 2) {
    await queryClient.prefetchQuery({
      queryKey: ["searchDesigners", query],
      queryFn: () => searchDesigners(query),
    });
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <SearchPage />
    </HydrationBoundary>
  );
}

