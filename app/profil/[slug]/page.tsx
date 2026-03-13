import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import DesignerProfilePage from "@/legacy-pages/DesignerProfile";
import { fetchDesignerProfile } from "@/hooks/useDesignerProfile";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import { PROFESSIONS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const designer = await fetchDesignerProfile(params.slug);
  if (!designer) {
    return buildMetadata({
      title: "Designer:in nicht gefunden",
      description: "Die angeforderte Profilseite konnte nicht gefunden werden.",
      path: `/profil/${params.slug}`,
      noindex: true,
    });
  }

  const professionLabel = PROFESSIONS.find((p) => p.id === designer.profession)?.label || "Designer:in";
  return buildMetadata({
    title: `${designer.name} - ${professionLabel}`,
    description:
      designer.tagline ||
      `${designer.name} ist Designer:in für ${professionLabel} in ${designer.city || "Österreich"}.`,
    path: `/profil/${designer.slug || params.slug}`,
  });
}

export default async function DesignerProfileRoute({ params }: { params: { slug: string } }) {
  const designer = await fetchDesignerProfile(params.slug);
  if (!designer) {
    notFound();
  }

  const professionLabel = PROFESSIONS.find((p) => p.id === designer.profession)?.label || "Designer:in";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: designer.name,
    jobTitle: professionLabel,
    description: designer.tagline || designer.bio,
    image: designer.avatarUrl,
    url: `${SITE_URL}/profil/${designer.slug || designer.id}`,
    ...(designer.city || designer.bundesland
      ? {
          address: {
            "@type": "PostalAddress",
            ...(designer.city ? { addressLocality: designer.city } : {}),
            ...(designer.bundesland ? { addressRegion: designer.bundesland } : {}),
            addressCountry: "AT",
          },
        }
      : {}),
    ...(designer.website ? { sameAs: [designer.website] } : {}),
  };

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["designer-profile", params.slug],
    queryFn: () => fetchDesignerProfile(params.slug),
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <DesignerProfilePage />
      </HydrationBoundary>
    </>
  );
}

