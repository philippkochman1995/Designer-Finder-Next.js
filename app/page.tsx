import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import IndexPage from "@/legacy-pages/Index";
import { fetchDesigners } from "@/hooks/useDesigners";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;
export const metadata = buildMetadata({ title: "DesignerFinder", path: "/" });

export default async function HomePage() {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["designers", {}],
    queryFn: () => fetchDesigners({}),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <IndexPage />
    </HydrationBoundary>
  );
}

