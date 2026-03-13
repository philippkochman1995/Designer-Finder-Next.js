import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import DesignersPage from "@/legacy-pages/Designers";
import { fetchDesigners } from "@/hooks/useDesigners";
import { buildMetadata } from "@/lib/seo";
import { getIndustryId, type IndustryType } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Alle Designer:innen finden",
  description: "Finde verifizierte Designer:innen für Grafikdesign, Webdesign, Fotografie und mehr in Österreich.",
  path: "/designer",
});

type SearchParams = Record<string, string | string[] | undefined>;

function splitCsv(value: string | string[] | undefined) {
  const merged = Array.isArray(value) ? value.join(",") : value || "";
  return merged.split(",").map((v) => v.trim()).filter(Boolean);
}

function asBool(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value.includes("true");
  return value === "true";
}

function toIndustries(labels: string[]): IndustryType[] {
  return labels.map((label) => getIndustryId(label)).filter((id): id is IndustryType => !!id);
}

export default async function DesignersRoute({ searchParams }: { searchParams: SearchParams }) {
  const professions = splitCsv(searchParams.profession);
  const bundeslaender = splitCsv(searchParams.bundesland);
  const budgets = splitCsv(searchParams.budget);
  const industries = toIndustries(splitCsv(searchParams.industry));
  const showAwardWinners = asBool(searchParams.awards);
  const showStudents = asBool(searchParams.students);

  const filters = {
    professions: professions.length > 0 ? (professions as any) : undefined,
    bundeslaender: bundeslaender.length > 0 ? bundeslaender : undefined,
    budgets: budgets.length > 0 ? (budgets as any) : undefined,
    industries: industries.length > 0 ? industries : undefined,
    showAwardWinners: showAwardWinners || undefined,
    showStudents: showStudents || undefined,
  };

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["designers", filters],
    queryFn: () => fetchDesigners(filters),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DesignersPage />
    </HydrationBoundary>
  );
}

